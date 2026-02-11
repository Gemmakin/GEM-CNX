import React, { useState, useEffect } from 'react';
import { Calculator, X, ArrowRight } from 'lucide-react';

interface FeeCalculatorProps {
  onClose: () => void;
}

export const FeeCalculator: React.FC<FeeCalculatorProps> = ({ onClose }) => {
  const [salePrice, setSalePrice] = useState<number>(0);
  const [buyPrice, setBuyPrice] = useState<number>(0);
  const [shipping, setShipping] = useState<number>(0);
  const [platformFeePercent, setPlatformFeePercent] = useState<number>(10); // Default 10% (e.g. Vinted/StockX avg)
  const [fixedFee, setFixedFee] = useState<number>(0.7); // Default fixed fee

  const [result, setResult] = useState({
    fees: 0,
    netPayout: 0,
    profit: 0,
    margin: 0
  });

  useEffect(() => {
    const fees = (salePrice * (platformFeePercent / 100)) + fixedFee;
    const netPayout = salePrice - fees - shipping;
    const profit = netPayout - buyPrice;
    const margin = buyPrice > 0 ? (profit / buyPrice) * 100 : 0;

    setResult({
      fees,
      netPayout,
      profit,
      margin
    });
  }, [salePrice, buyPrice, shipping, platformFeePercent, fixedFee]);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-dark-850 border border-dark-700 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-dark-700 flex justify-between items-center bg-dark-900">
          <div className="flex items-center gap-2">
            <Calculator size={20} className="text-brand-purple" />
            <h2 className="text-lg font-semibold text-white">Simulateur de Profit</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase">Prix Achat (€)</label>
              <input
                type="number"
                value={buyPrice || ''}
                onChange={(e) => setBuyPrice(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-dark-900 border border-dark-700 rounded-lg text-white focus:ring-1 focus:ring-brand-purple outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase">Prix Vente (€)</label>
              <input
                type="number"
                value={salePrice || ''}
                onChange={(e) => setSalePrice(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-dark-900 border border-dark-700 rounded-lg text-white focus:ring-1 focus:ring-brand-purple outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
             <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase">Frais %</label>
              <input
                type="number"
                value={platformFeePercent}
                onChange={(e) => setPlatformFeePercent(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-dark-900 border border-dark-700 rounded-lg text-white focus:ring-1 focus:ring-brand-purple outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase">Frais Fixe</label>
              <input
                type="number"
                value={fixedFee}
                onChange={(e) => setFixedFee(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-dark-900 border border-dark-700 rounded-lg text-white focus:ring-1 focus:ring-brand-purple outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase">Livraison</label>
              <input
                type="number"
                value={shipping}
                onChange={(e) => setShipping(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-dark-900 border border-dark-700 rounded-lg text-white focus:ring-1 focus:ring-brand-purple outline-none"
              />
            </div>
          </div>

          <div className="bg-dark-900 rounded-xl p-4 border border-dark-700 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Total Frais:</span>
              <span className="text-red-400">-{result.fees.toFixed(2)} €</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Net Vendeur:</span>
              <span className="text-white font-medium">{result.netPayout.toFixed(2)} €</span>
            </div>
            <div className="h-px bg-dark-700 my-2"></div>
            <div className="flex justify-between items-center">
              <span className="text-slate-300 font-medium">Bénéfice Net</span>
              <div className="text-right">
                <div className={`text-xl font-bold ${result.profit >= 0 ? 'text-brand-green' : 'text-red-500'}`}>
                  {result.profit > 0 ? '+' : ''}{result.profit.toFixed(2)} €
                </div>
                <div className={`text-xs ${result.profit >= 0 ? 'text-brand-greenDim' : 'text-red-900'}`}>
                  ROI: {result.margin.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};