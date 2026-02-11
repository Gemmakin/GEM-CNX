import React, { useRef } from 'react';
import { X, Save, Upload, Download, Settings, Database } from 'lucide-react';

interface SettingsModalProps {
  monthlyGoal: number;
  onUpdateGoal: (goal: number) => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
  monthlyGoal, 
  onUpdateGoal, 
  onExportData, 
  onImportData, 
  onClose 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      onImportData(e.target.files[0]);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-dark-850 border border-dark-700 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-dark-700 flex justify-between items-center bg-dark-900">
          <div className="flex items-center gap-2">
            <Settings size={20} className="text-slate-200" />
            <h2 className="text-lg font-semibold text-white">Paramètres</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6 space-y-8">
          {/* Goal Section */}
          <div>
            <h3 className="text-sm font-medium text-brand-purple mb-3 uppercase tracking-wide flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-purple"></span>
              Objectifs
            </h3>
            <div className="bg-dark-900 p-4 rounded-xl border border-dark-700">
              <label className="block text-xs font-medium text-slate-400 mb-2">Objectif de Bénéfice Mensuel (€)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={monthlyGoal}
                  onChange={(e) => onUpdateGoal(parseFloat(e.target.value) || 0)}
                  className="flex-1 px-3 py-2 bg-dark-800 border border-dark-700 rounded-lg text-white focus:ring-1 focus:ring-brand-purple outline-none"
                />
                <div className="flex items-center justify-center px-3 bg-dark-800 border border-dark-700 rounded-lg text-slate-400">
                  €
                </div>
              </div>
            </div>
          </div>

          {/* Data Section */}
          <div>
            <h3 className="text-sm font-medium text-brand-green mb-3 uppercase tracking-wide flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-green"></span>
              Données & Sauvegarde
            </h3>
            <div className="bg-dark-900 p-4 rounded-xl border border-dark-700 space-y-3">
              <p className="text-xs text-slate-500 mb-2">
                Sauvegardez l'intégralité de vos données (Transactions + Dépenses) dans un fichier JSON sécurisé.
              </p>
              
              <button 
                onClick={onExportData}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-dark-800 hover:bg-dark-700 border border-dark-700 rounded-lg text-white transition-all"
              >
                <Download size={18} className="text-brand-green" />
                Sauvegarder tout (Backup JSON)
              </button>

              <div className="relative">
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".json"
                  className="hidden"
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-dark-800 hover:bg-dark-700 border border-dark-700 rounded-lg text-white transition-all"
                >
                  <Upload size={18} className="text-brand-purple" />
                  Restaurer une sauvegarde
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
