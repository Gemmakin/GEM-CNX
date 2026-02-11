import React, { useState, useEffect } from 'react';
import { CheckCircle, X, DollarSign } from 'lucide-react';
import { Transaction, SalesPlatform } from '../types';

interface SaleModalProps {
  transaction: Transaction;
  onConfirm: (id: string, finalPrice: number, fees: number, platform: SalesPlatform) => void;
  onClose: () => void;
}

export const SaleModal: React.FC<SaleModalProps> = ({ transaction, onConfirm, onClose }) => {
  const [finalPrice, setFinalPrice] = useState(transaction.sellPrice.toString());
  const [fees, setFees] = useState('0');
  const [platform, setPlatform] = useState<SalesPlatform>(transaction.platform || 'Vinted');
  const [profit, setProfit] = useState(0);

  useEffect(() => {
    const price = parseFloat(finalPrice) || 0;
    const fee = parseFloat(fees) || 0;
    const totalCost = transaction.buyPrice + transaction.buyShipping;
    setProfit(price - fee - totalCost);
  }, [finalPrice, fees, transaction]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(transaction.id, parseFloat(finalPrice) || 0, parseFloat(fees) || 0, platform);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-dark-850 border border-dark-700 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-dark-700 flex justify-between items-center bg-dark-900">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <CheckCircle size={20} className="text-brand-green" />
            Valider la Vente
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="bg-dark-900/50 p-3 rounded-lg border border-dark-700 mb-4">
            <p className="text-xs text-slate-400 uppercase">Article</p>
            <p className="text-white font-medium truncate">{transaction.name}</p>
            <div className="flex justify-between mt-2 text-xs">
              <span className="text-slate-500">Coût Total (Achat + Port):</span>
              <span className="text-slate-300">{(transaction.buyPrice + transaction.buyShipping).toFixed(2)} €</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Prix de Vente Final (€)</label>
            <input
              type="number"
              step="0.01"
              value={finalPrice}
              onChange={(e) => setFinalPrice(e.target.value)}
              className="w-full px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-white focus:ring-2 focus:ring-brand-green focus:border-transparent outline-none transition-all"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Plateforme de Vente</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as SalesPlatform)}
              className="w-full px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-white focus:ring-2 focus:ring-brand-green focus:border-transparent outline-none transition-all appearance-none"
            >
              <option value="Vinted">Vinted</option>
              <option value="eBay">eBay</option>
              <option value="Leboncoin">Leboncoin</option>
              <option value="StockX">StockX</option>
              <option value="Goat">Goat</option>
              <option value="Vestiaire">Vestiaire</option>
              <option value="Autre">Autre</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Frais de Vente / Port (€)</label>
            <input
              type="number"
              step="0.01"
              value={fees}
              onChange={(e) => setFees(e.target.value)}
              className="w-full px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-white focus:ring-2 focus:ring-brand-purple focus:border-transparent outline-none transition-all"
              placeholder="Ex: Frais Vinted, Envoi..."
            />
            <p className="text-[10px] text-slate-500 mt-1">Inclure les frais de plateforme et d'envoi à votre charge.</p>
          </div>

          <div className="pt-2">
            <div className="flex justify-between items-center mb-4 px-2">
              <span className="text-sm text-slate-400">Bénéfice Net Estimé</span>
              <span className={`text-xl font-bold ${profit >= 0 ? 'text-brand-green' : 'text-red-500'}`}>
                {profit > 0 ? '+' : ''}{profit.toFixed(2)} €
              </span>
            </div>
            <button
              type="submit"
              className="w-full bg-brand-green hover:bg-emerald-500 text-black font-bold py-3 rounded-lg transition-all shadow-lg shadow-brand-green/20"
            >
              Confirmer la Vente
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
