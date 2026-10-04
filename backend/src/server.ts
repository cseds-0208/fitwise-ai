import app from './app';

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🥗  FITWISE AI — AI FITNESS, NUTRITION & FOOD GUARDIAN  🥗  ║
║                                                               ║
║   "Before you eat it, ask your AI."                           ║
║                                                               ║
║   🌐 Server:        http://localhost:${PORT}                   ║
║   🩺 Health Check:  http://localhost:${PORT}/api/health            ║
║                                                               ║
║   Status: Ready for College Evaluation & Interactive Demo     ║
╚═══════════════════════════════════════════════════════════════╝
  `);
});
