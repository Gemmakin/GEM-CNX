import React, { useState } from 'react';
import { X, Plus, Trash2, Receipt, TrendingDown } from 'lucide-react';
import { Expense } from '../types';

interface ExpenseModalProps {
  expenses: Expense[];
  onAdd: (expense: Omit<Expense, 'id'>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({ expenses, onAdd, onDelete, onClose }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<'Abonnement' | 'Fournitures' | 'Transport' | 'Autre'>('Autre');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;

    onAdd({
      description,
      amount: parseFloat(amount),
      category,
      date: new Date(date).toISOString()
    });

    setDescription('');
    setAmount('');
  };

  const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-dark-850 border border-dark-700 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-dark-700 flex justify-between items-center bg-dark-900">
          <div className="flex items-center gap-2">
            <Receipt size={20} className="text-red-500" />
            <h2 className="text-lg font-semibold text-white">Gestion des Frais Généraux</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
          {/* Form Section */}
          <div className="p-6 border-b md:border-b-0 md:border-r border-dark-700 w-full md:w-1/3 bg-dark-900/30">
            <h3 className="text-sm font-medium text-slate-300 mb-4 uppercase tracking-wide">Ajouter une dépense</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-dark-900 border border-dark-700 rounded-lg text-white placeholder-slate-600 focus:ring-1 focus:ring-red-500 outline-none"
                  placeholder="Ex: Scotch, Bot Vinted..."
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Montant (€)</label>
                <input
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-dark-900 border border-dark-700 rounded-lg text-white placeholder-slate-600 focus:ring-1 focus:ring-red-500 outline-none"
                  placeholder="0.00"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Catégorie</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full px-3 py-2 bg-dark-900 border border-dark-700 rounded-lg text-white focus:ring-1 focus:ring-red-500 outline-none"
                >
                  <option value="Abonnement">Abonnement</option>
                  <option value="Fournitures">Fournitures</option>
                  <option value="Transport">Transport</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 bg-dark-900 border border-dark-700 rounded-lg text-white focus:ring-1 focus:ring-red-500 outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-500 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2 mt-2"
              >
                <Plus size={16} />
                Ajouter
              </button>
            </form>
          </div>

          {/* List Section */}
          <div className="flex-1 flex flex-col h-full overflow-hidden">
            <div className="p-4 border-b border-dark-700 bg-dark-850 flex justify-between items-center">
              <span className="text-sm text-slate-400">Total Dépenses</span>
              <span className="text-xl font-bold text-red-500">-{totalExpenses.toFixed(2)} €</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
              {expenses.length === 0 ? (
                <div className="text-center text-slate-500 py-8 text-sm italic">
                  Aucune dépense enregistrée.
                </div>
              ) : (
                expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(expense => (
                  <div key={expense.id} className="flex items-center justify-between bg-dark-900 p-3 rounded-lg border border-dark-700 group">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-red-500/10 text-red-500">
                        <TrendingDown size={14} />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{expense.description}</p>
                        <div className="flex gap-2 text-[10px] text-slate-500">
                          <span>{new Date(expense.date).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>{expense.category}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-white">-{expense.amount.toFixed(2)} €</span>
                      <button 
                        onClick={() => onDelete(expense.id)}
                        className="text-slate-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
