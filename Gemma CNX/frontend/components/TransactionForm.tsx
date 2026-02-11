import React, { useState } from 'react';
import { Plus, X, Layers, Package, Trash2 } from 'lucide-react';
import { Transaction, SalesPlatform } from '../types';

interface TransactionFormProps {
  onAdd: (transactions: Omit<Transaction, 'id' | 'dateListed'>[]) => void;
  onClose: () => void;
}

interface LotItemDraft {
  id: string;
  name: string;
  sellPrice: string;
  category: string;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ onAdd, onClose }) => {
  const [mode, setMode] = useState<'single' | 'bulk'>('single');
  
  // Single Mode State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Sneakers');
  const [platform, setPlatform] = useState<SalesPlatform>('Vinted');
  const [sellPrice, setSellPrice] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [buyShipping, setBuyShipping] = useState('');

  // Bulk Mode State
  const [lotName, setLotName] = useState('');
  const [totalBuyPrice, setTotalBuyPrice] = useState('');
  const [totalBuyShipping, setTotalBuyShipping] = useState('');
  const [lotItems, setLotItems] = useState<LotItemDraft[]>([]);
  
  // Temporary state for adding an item to the lot
  const [tempItemName, setTempItemName] = useState('');
  const [tempItemPrice, setTempItemPrice] = useState('');
  const [tempItemCategory, setTempItemCategory] = useState('Vêtements');

  const handleAddLotItem = () => {
    if (!tempItemName || !tempItemPrice) return;
    setLotItems(prev => [
      ...prev, 
      { 
        id: crypto.randomUUID(), 
        name: tempItemName, 
        sellPrice: tempItemPrice,
        category: tempItemCategory
      }
    ]);
    setTempItemName('');
    setTempItemPrice('');
  };

  const removeLotItem = (id: string) => {
    setLotItems(prev => prev.filter(item => item.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newTransactions: Omit<Transaction, 'id' | 'dateListed'>[] = [];

    if (mode === 'single') {
      if (!name || !sellPrice) return;
      newTransactions.push({
        name,
        category,
        platform,
        buyPrice: parseFloat(buyPrice) || 0,
        buyShipping: parseFloat(buyShipping) || 0,
        sellPrice: parseFloat(sellPrice) || 0,
        sellFees: 0,
        status: 'listed',
      });
    } else {
      if (lotItems.length === 0) return;
      
      const lotId = crypto.randomUUID();
      const totalCost = parseFloat(totalBuyPrice) || 0;
      const totalShip = parseFloat(totalBuyShipping) || 0;
      
      const unitCost = totalCost / lotItems.length;
      const unitShip = totalShip / lotItems.length;

      lotItems.forEach(item => {
        newTransactions.push({
          name: item.name,
          category: item.category,
          platform: 'Vinted', // Default for bulk, can be changed later
          buyPrice: unitCost,
          buyShipping: unitShip,
          sellPrice: parseFloat(item.sellPrice) || 0,
          sellFees: 0,
          status: 'listed',
          lotId: lotId,
          lotName: lotName || 'Lot Sans Nom'
        });
      });
    }

    onAdd(newTransactions);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-dark-850 border border-dark-700 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-dark-700 flex justify-between items-center bg-dark-900 flex-shrink-0">
          <h2 className="text-lg font-semibold text-white">Ajouter au Stock</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <div className="px-6 pt-4 flex-shrink-0">
          <div className="flex bg-dark-900 p-1 rounded-lg border border-dark-700">
            <button
              onClick={() => setMode('single')}
              className={`flex-1 py-2 text-sm font-medium rounded-md flex items-center justify-center gap-2 transition-all ${
                mode === 'single' ? 'bg-dark-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Package size={16} />
              Unitaire
            </button>
            <button
              onClick={() => setMode('bulk')}
              className={`flex-1 py-2 text-sm font-medium rounded-md flex items-center justify-center gap-2 transition-all ${
                mode === 'bulk' ? 'bg-dark-800 text-brand-purple shadow-sm' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Layers size={16} />
              Lot / Groupé
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar">
          <form id="txForm" onSubmit={handleSubmit} className="space-y-5">
            
            {/* --- SINGLE MODE --- */}
            {mode === 'single' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Nom du produit</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-white placeholder-slate-600 focus:ring-2 focus:ring-brand-green focus:border-transparent outline-none transition-all"
                    placeholder="Ex: Nike Dunk Low Panda"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Catégorie</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-white focus:ring-2 focus:ring-brand-green focus:border-transparent outline-none transition-all appearance-none"
                    >
                      <option value="Sneakers">Sneakers</option>
                      <option value="Vêtements">Vêtements</option>
                      <option value="High-Tech">High-Tech</option>
                      <option value="Montres">Montres</option>
                      <option value="Cartes">Cartes à collectionner</option>
                      <option value="Autre">Autre</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Plateforme</label>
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
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Prix Achat (€)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={buyPrice}
                      onChange={(e) => setBuyPrice(e.target.value)}
                      className="w-full px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-white placeholder-slate-600 focus:ring-2 focus:ring-brand-green focus:border-transparent outline-none transition-all"
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Frais Port Achat (€)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={buyShipping}
                      onChange={(e) => setBuyShipping(e.target.value)}
                      className="w-full px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-white placeholder-slate-600 focus:ring-2 focus:ring-brand-green focus:border-transparent outline-none transition-all"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Prix de vente est. (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={sellPrice}
                    onChange={(e) => setSellPrice(e.target.value)}
                    className="w-full px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-white placeholder-slate-600 focus:ring-2 focus:ring-brand-green focus:border-transparent outline-none transition-all"
                    placeholder="0.00"
                    required
                  />
                </div>
              </>
            )}

            {/* --- BULK MODE --- */}
            {mode === 'bulk' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-brand-purple mb-1.5 uppercase tracking-wide">Nom du Lot</label>
                  <input
                    type="text"
                    value={lotName}
                    onChange={(e) => setLotName(e.target.value)}
                    className="w-full px-4 py-3 bg-dark-900 border border-brand-purple/30 rounded-lg text-white placeholder-slate-600 focus:ring-2 focus:ring-brand-purple focus:border-transparent outline-none transition-all"
                    placeholder="Ex: Vide Grenier 12/05"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Coût Total Lot (€)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={totalBuyPrice}
                      onChange={(e) => setTotalBuyPrice(e.target.value)}
                      className="w-full px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-white placeholder-slate-600 focus:ring-2 focus:ring-brand-purple focus:border-transparent outline-none transition-all"
                      placeholder="0.00"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wide">Frais Port Total (€)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={totalBuyShipping}
                      onChange={(e) => setTotalBuyShipping(e.target.value)}
                      className="w-full px-4 py-3 bg-dark-900 border border-dark-700 rounded-lg text-white placeholder-slate-600 focus:ring-2 focus:ring-brand-purple focus:border-transparent outline-none transition-all"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="border-t border-dark-700 pt-4">
                  <label className="block text-sm font-medium text-white mb-3">Contenu du Lot</label>
                  
                  {/* Add Item Inputs */}
                  <div className="grid grid-cols-12 gap-2 mb-4">
                    <div className="col-span-5">
                      <input
                        type="text"
                        value={tempItemName}
                        onChange={(e) => setTempItemName(e.target.value)}
                        className="w-full px-3 py-2 bg-dark-900 border border-dark-700 rounded-lg text-sm text-white placeholder-slate-500 focus:ring-1 focus:ring-brand-purple outline-none"
                        placeholder="Nom article"
                      />
                    </div>
                    <div className="col-span-3">
                       <select
                        value={tempItemCategory}
                        onChange={(e) => setTempItemCategory(e.target.value)}
                        className="w-full px-2 py-2 bg-dark-900 border border-dark-700 rounded-lg text-sm text-white focus:ring-1 focus:ring-brand-purple outline-none"
                      >
                        <option value="Vêtements">Vêtements</option>
                        <option value="Sneakers">Sneakers</option>
                        <option value="High-Tech">High-Tech</option>
                        <option value="Autre">Autre</option>
                      </select>
                    </div>
                    <div className="col-span-3">
                      <input
                        type="number"
                        value={tempItemPrice}
                        onChange={(e) => setTempItemPrice(e.target.value)}
                        className="w-full px-3 py-2 bg-dark-900 border border-dark-700 rounded-lg text-sm text-white placeholder-slate-500 focus:ring-1 focus:ring-brand-purple outline-none"
                        placeholder="Prix Vente"
                      />
                    </div>
                    <div className="col-span-1">
                      <button
                        type="button"
                        onClick={handleAddLotItem}
                        className="w-full h-full bg-brand-purple hover:bg-brand-purpleDim text-white rounded-lg flex items-center justify-center transition-colors"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  {/* List of added items */}
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {lotItems.length === 0 ? (
                      <div className="text-center py-4 text-slate-500 text-xs italic border border-dashed border-dark-700 rounded-lg">
                        Ajoutez des articles au lot ci-dessus
                      </div>
                    ) : (
                      lotItems.map((item) => (
                        <div key={item.id} className="flex items-center justify-between bg-dark-800 p-2 rounded-lg border border-dark-700">
                          <div className="flex items-center gap-2 overflow-hidden">
                            <span className="text-xs font-medium text-white truncate max-w-[120px]">{item.name}</span>
                            <span className="text-[10px] px-1.5 py-0.5 bg-dark-900 rounded text-slate-400">{item.category}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-brand-green">{item.sellPrice} €</span>
                            <button 
                              type="button" 
                              onClick={() => removeLotItem(item.id)}
                              className="text-slate-500 hover:text-red-500 transition-colors"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  
                  {lotItems.length > 0 && (
                    <div className="mt-3 text-xs text-slate-400 flex justify-between bg-dark-900/50 p-2 rounded border border-dark-700">
                      <span>Coût unitaire calculé:</span>
                      <span className="text-white font-medium">
                        {((parseFloat(totalBuyPrice) || 0) / lotItems.length + (parseFloat(totalBuyShipping) || 0) / lotItems.length).toFixed(2)} € / article
                      </span>
                    </div>
                  )}
                </div>
              </>
            )}
          </form>
        </div>

        <div className="p-6 pt-0 flex-shrink-0">
          <button
            type="submit"
            form="txForm"
            className={`w-full font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg ${
              mode === 'bulk' 
                ? 'bg-gradient-to-r from-brand-purple to-purple-600 hover:from-purple-500 hover:to-purple-400 text-white shadow-brand-purple/20'
                : 'bg-gradient-to-r from-brand-green to-emerald-600 hover:from-emerald-500 hover:to-emerald-400 text-white shadow-brand-green/20'
            }`}
          >
            <Plus size={18} />
            {mode === 'bulk' ? `Ajouter le Lot (${lotItems.length} articles)` : 'Ajouter au stock'}
          </button>
        </div>
      </div>
    </div>
  );
};
