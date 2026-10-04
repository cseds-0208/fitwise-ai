import request from 'supertest';
import app from '../src/app';
import prisma from '../src/utils/prisma';

describe('LIFEQUEST End-to-End API Integration Suite', () => {
  let userToken: string;
  let userId: string;
  let questId: string;
  let shopItemId: string;

  beforeAll(async () => {
    // Ensure clean test user
    const testEmail = 'testadventurer@lifequest.game';
    const existing = await prisma.user.findUnique({ where: { email: testEmail } });
    if (existing) {
      await prisma.user.delete({ where: { id: existing.id } });
    }
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test('GET /api/health - Returns API health and product info', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.product).toContain('LIFEQUEST');
  });

  test('POST /api/auth/signup - Creates new user, character, and starter attributes', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        email: 'testadventurer@lifequest.game',
        password: 'password123',
        characterName: 'Kaelen',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.character.name).toBe('Kaelen');
    expect(res.body.data.user.character.level).toBe(1);
    expect(res.body.data.user.character.gold).toBe(150);
    expect(res.body.data.user.character.attributes.intellect).toBe(10);

    userToken = res.body.data.token;
    userId = res.body.data.user.id;
  });

  test('POST /api/auth/login - Successfully authenticates and returns token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'testadventurer@lifequest.game',
        password: 'password123',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
  });

  test('POST /api/auth/demo - Judge 1-click login returns Ayush Level 8', async () => {
    const res = await request(app).post('/api/auth/demo');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.character.name).toBe('Ayush');
    expect(res.body.data.user.character.level).toBe(8);
    expect(res.body.data.user.character.gold).toBeGreaterThanOrEqual(1000);
  });

  test('POST /api/quests - Creates a custom quest with server-calculated rewards', async () => {
    const res = await request(app)
      .post('/api/quests')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        title: 'Master Graph Algorithms',
        description: 'Implement Dijkstra and BFS',
        category: 'INTELLECT',
        difficulty: 'HARD',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Master Graph Algorithms');
    expect(res.body.data.xpReward).toBe(100); // Server calculated
    expect(res.body.data.goldReward).toBe(45); // Server calculated

    questId = res.body.data.id;
  });

  test('POST /api/quests/:id/complete - Completes quest atomically, awards XP, Gold & increases attribute', async () => {
    const res = await request(app)
      .post(`/api/quests/${questId}/complete`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.xpAwarded).toBe(100);
    expect(res.body.data.goldAwarded).toBe(45);
    expect(res.body.data.attributeIncreased).toBe('intellect');
    expect(res.body.data.attributeBonus).toBe(4);

    // Starting at 0 XP with 100 threshold -> 100 XP gained triggers Level Up to Level 2!
    expect(res.body.data.progression.leveledUp).toBe(true);
    expect(res.body.data.progression.newLevel).toBe(2);
  });

  test('POST /api/quests/:id/complete - Duplicate completion on same day is rejected', async () => {
    const res = await request(app)
      .post(`/api/quests/${questId}/complete`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(500);
    expect(res.body.error).toContain('already been completed today');
  });

  test('GET /api/shop/items - Lists items and indicates purchase status', async () => {
    const res = await request(app)
      .get('/api/shop/items')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);

    // Save flame badge ID (costs 150 gold)
    const flameBadge = res.body.data.find((item: any) => item.key === 'flame_badge');
    shopItemId = flameBadge ? flameBadge.id : res.body.data[0].id;
  });

  test('POST /api/shop/purchase - Rejects purchase if insufficient gold', async () => {
    // Crown costs 1000 gold; user has around 50 + 45 = 95 gold
    const crown = await prisma.item.findUnique({ where: { key: 'legendary_crown' } });
    if (crown) {
      const res = await request(app)
        .post('/api/shop/purchase')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ itemId: crown.id });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('Insufficient Gold');
    }
  });

  test('POST /api/shop/purchase - Successfully purchases item with atomic transaction when gold is sufficient', async () => {
    // Grant gold to user to test purchase
    const char = await prisma.character.findUnique({ where: { userId } });
    if (char) {
      await prisma.character.update({
        where: { id: char.id },
        data: { gold: 300 },
      });
    }

    const res = await request(app)
      .post('/api/shop/purchase')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ itemId: shopItemId });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.updatedGold).toBe(150); // 300 - 150
  });

  test('POST /api/shop/purchase - Prevents purchasing the exact same unique item twice', async () => {
    const res = await request(app)
      .post('/api/shop/purchase')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ itemId: shopItemId });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('already own');
  });

  test('GET /api/activity - Verifies activity log persistence', async () => {
    const res = await request(app)
      .get('/api/activity')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThan(0);
    // Should have QUEST_COMPLETED and ITEM_PURCHASED logs
    const types = res.body.data.map((l: any) => l.type);
    expect(types).toContain('QUEST_COMPLETED');
    expect(types).toContain('ITEM_PURCHASED');
  });
});
