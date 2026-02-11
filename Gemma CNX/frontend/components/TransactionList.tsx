import React, { useState, useMemo } from 'react';
import { CheckCircle, Trash2, Clock, ArrowRight, Truck, ChevronDown, ChevronRight, Layers } from 'lucide-react';
import { Transaction } from '../types';

interface TransactionListProps {
  transactions: Transaction[];
  onMarkSold: (id: string) => void;
  onDelete: (id: string) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({ transactions, onMarkSold, onDelete }) => {
  const [expandedLots, setExpandedLots] = useState<Set<string>>(new Set());

  const toggleLot = (lotId: string) => {
    const newExpanded = new Set(expandedLots);
    if (newExpanded.has(lotId)) {
      newExpanded.delete(lotId);
    } else {
      newExpanded.add(lotId);
    }
    setExpandedLots(newExpanded);
  };

  // Group transactions
  const { groupedData } = useMemo(() => {
    const singles: Transaction[] = [];
    const lotsMap = new Map<string, Transaction[]>();

    // Sort by date listed descending first
    const sorted = [...transactions].sort((a, b) => 
      new Date(b.dateListed).getTime() - new Date(a.dateListed).getTime()
    );

    sorted.forEach(t => {
      if (t.lotId) {
        if (!lotsMap.has(t.lotId)) {
          lotsMap.set(t.lotId, []);
        }
        lotsMap.get(t.lotId)!.push(t);
      } else {
        singles.push(t);
      }
    });

    // Combine into a display list
    // We want to show Lots as single entries initially
    const displayList: Array<{ type: 'single', data: Transaction } | { type: 'lot', id: string, name: string, items: Transaction[] }> = [];

    // We need to merge singles and lots based on the most recent date in the lot
    const lotEntries = Array.from(lotsMap.entries()).map(([id, items]) => ({
      type: 'lot' as const,
      id,
      name: items[0].lotName || 'Lot Sans Nom',
      items,
      date: items[0].dateListed // Use first item date for sorting
    }));

    const singleEntries = singles.map(t => ({
      type: 'single' as const,
      data: t,
      date: t.dateListed
    }));

    const combined = [...lotEntries, ...singleEntries].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return { groupedData: combined };
  }, [transactions]);

  const renderRow = (t: Transaction, isChild: boolean = false) => {
    const totalCost = t.buyPrice + t.buyShipping;
    const profit = t.sellPrice - t.sellFees - totalCost;
    const isSold = t.status === 'sold';

    return (
      <tr key={t.id} className={`hover:bg-dark-900/50 transition-colors group ${isChild ? 'bg-dark-900/30' : ''}`}>
        <td className="px-6 py-4 font-medium text-white">
          <div className={`flex items-center gap-3 ${isChild ? 'pl-8' : ''}`}>
            {isChild && <div className="w-2 h-px bg-slate-600"></div>}
            <div>
              {t.name}
              <div className="text-[10px] text-slate-500">{new Date(t.dateListed).toLocaleDateString()}</div>
            </div>
          </div>
        </td>
        <td className="px-6 py-4 text-slate-400">
          <span className="inline-flex items-center px-2 py-1 rounded-md bg-dark-900 border border-dark-700 text-xs">
            {t.category}
          </span>
        </td>
        <td className="px-6 py-4 text-slate-400">
          <div>{totalCost.toFixed(2)} €</div>
          {t.buyShipping > 0 && (
            <div className="text-[10px] text-slate-600 flex items-center gap-1">
              <Truck size={10} /> dont {t.buyShipping.toFixed(2)}€
            </div>
          )}
        </td>
        <td className="px-6 py-4 text-slate-400">{t.sellPrice.toFixed(2)} €</td>
        <td className="px-6 py-4 text-slate-500">
          {isSold ? `-${t.sellFees.toFixed(2)} €` : '-'}
        </td>
        <td className={`px-6 py-4 font-bold ${profit >= 0 ? 'text-brand-green' : 'text-red-500'}`}>
          {profit > 0 ? '+' : ''}{profit.toFixed(2)} €
        </td>
        <td className="px-6 py-4">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
            isSold 
              ? 'bg-brand-green/10 text-brand-green border-brand-green/20' 
              : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
          }`}>
            {isSold ? <CheckCircle size={12} /> : <Clock size={12} />}
            {isSold ? 'Vendu' : 'En vente'}
          </span>
        </td>
        <td className="px-6 py-4 text-right">
          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {!isSold && (
              <button 
                onClick={() => onMarkSold(t.id)}
                className="p-2 text-brand-green hover:bg-brand-green/10 rounded-lg transition-colors"
                title="Marquer comme vendu"
              >
                <CheckCircle size={18} />
              </button>
            )}
            <button 
              onClick={() => onDelete(t.id)}
              className="p-2 text-slate-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
              title="Supprimer"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="bg-dark-850 rounded-xl border border-dark-700 overflow-hidden shadow-lg bg-card-gradient">
      <div className="px-6 py-4 border-b border-dark-700 flex justify-between items-center bg-dark-900/50">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <span className="w-1 h-6 bg-brand-green rounded-full"></span>
          Historique des Transactions
        </h3>
        <span className="text-xs font-medium px-2.5 py-1 bg-dark-900 text-slate-400 border border-dark-700 rounded-full">
          {transactions.length} articles
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-dark-900 text-slate-400 uppercase text-xs tracking-wider">
            <tr>
              <th className="px-6 py-4 font-medium">Produit</th>
              <th className="px-6 py-4 font-medium">Catégorie</th>
              <th className="px-6 py-4 font-medium">Coût Total</th>
              <th className="px-6 py-4 font-medium">Vente</th>
              <th className="px-6 py-4 font-medium">Frais</th>
              <th className="px-6 py-4 font-medium">Marge</th>
              <th className="px-6 py-4 font-medium">Statut</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-700">
            {groupedData.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                  Aucune transaction enregistrée. Commencez par ajouter un article.
                </td>
              </tr>
            ) : (
              groupedData.map((entry, index) => {
                if (entry.type === 'single') {
                  return renderRow(entry.data);
                } else {
                  // Render Lot Header
                  const isExpanded = expandedLots.has(entry.id);
                  const soldCount = entry.items.filter(i => i.status === 'sold').length;
                  const totalCount = entry.items.length;
                  const totalLotCost = entry.items.reduce((acc, i) => acc + i.buyPrice + i.buyShipping, 0);
                  const totalLotSell = entry.items.reduce((acc, i) => acc + i.sellPrice, 0);
                  const totalLotProfit = entry.items.reduce((acc, i) => acc + (i.sellPrice - i.sellFees - (i.buyPrice + i.buyShipping)), 0);

                  return (
                    <React.Fragment key={`lot-${entry.id}`}>
                      <tr 
                        className="bg-dark-900/80 hover:bg-dark-900 cursor-pointer transition-colors border-l-4 border-brand-purple"
                        onClick={() => toggleLot(entry.id)}
                      >
                        <td className="px-6 py-4 font-medium text-white">
                          <div className="flex items-center gap-3">
                            {isExpanded ? <ChevronDown size={16} className="text-brand-purple" /> : <ChevronRight size={16} className="text-slate-500" />}
                            <Layers size={16} className="text-brand-purple" />
                            <div>
                              {entry.name}
                              <div className="text-[10px] text-slate-500">{totalCount} articles</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-400">
                          <span className="inline-flex items-center px-2 py-1 rounded-md bg-brand-purple/10 border border-brand-purple/20 text-brand-purple text-xs">
                            Lot
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-400 font-medium">{totalLotCost.toFixed(2)} €</td>
                        <td className="px-6 py-4 text-slate-400">{totalLotSell.toFixed(2)} €</td>
                        <td className="px-6 py-4 text-slate-500">-</td>
                        <td className={`px-6 py-4 font-bold ${totalLotProfit >= 0 ? 'text-brand-green' : 'text-red-500'}`}>
                          {totalLotProfit > 0 ? '+' : ''}{totalLotProfit.toFixed(2)} €
                        </td>
                        <td className="px-6 py-4">
                          <div className="w-full bg-dark-700 rounded-full h-2 max-w-[100px]">
                            <div 
                              className="bg-brand-purple h-2 rounded-full transition-all" 
                              style={{ width: `${(soldCount / totalCount) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-[10px] text-slate-500 mt-1 block">{soldCount}/{totalCount} vendus</span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {/* Actions for lot if needed, maybe delete whole lot */}
                        </td>
                      </tr>
                      {isExpanded && entry.items.map(item => renderRow(item, true))}
                    </React.Fragment>
                  );
                }
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
