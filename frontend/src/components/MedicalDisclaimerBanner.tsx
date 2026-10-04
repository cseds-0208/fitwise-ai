import React, { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';

export const MedicalDisclaimerBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 px-4 py-2 text-xs sm:text-sm text-amber-700 dark:text-amber-300 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 max-w-5xl mx-auto flex-1">
        <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
        <span>
          <strong>Medical Disclaimer:</strong> Nutrition and calorie estimates are approximate and for general fitness purposes only. FitWise AI does not provide medical diagnosis or treatment. Consult a licensed healthcare provider before undertaking significant dietary or workout changes.
        </span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-amber-600 dark:text-amber-400 hover:opacity-75 p-1 rounded"
        title="Dismiss notice"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
