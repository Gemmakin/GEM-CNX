import React, { useState, useEffect, useRef } from 'react';
import { LayoutDashboard, List, PlusCircle, Gem, Calculator, Download, Upload, Receipt, Settings } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { TransactionList } from './components/TransactionList';
import { TransactionForm } from './components/TransactionForm';
import { FeeCalculator } from './components/FeeCalculator';
import { SaleModal } from './components/SaleModal';
import { ExpenseModal } from './components/ExpenseModal';
import { SettingsModal } from './components/SettingsModal';
import { Transaction, SalesPlatform, Expense } from './types';

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory'>('dashboard');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [saleModalItem, setSaleModalItem] = useState<Transaction | null>(null);
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [monthlyGoal, setMonthlyGoal] = useState<number>(1000);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Splash Screen Timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // Load Data
  useEffect(() => {
    const savedTx = localStorage.getItem('gemma_transactions');
    const savedExp = localStorage.getItem('gemma_expenses');
    const savedGoal = localStorage.getItem('gemma_goal');

    if (savedTx) {
      try { setTransactions(JSON.parse(savedTx)); } catch (e) { console.error(e); }
    }
    if (savedExp) {
      try { setExpenses(JSON.parse(savedExp)); } catch (e) { console.error(e); }
    }
    if (savedGoal) {
      try { setMonthlyGoal(parseFloat(savedGoal)); } catch (e) { console.error(e); }
    }
  }, []);

  // Save Data
  useEffect(() => {
    localStorage.setItem('gemma_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('gemma_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('gemma_goal', monthlyGoal.toString());
  }, [monthlyGoal]);

  // Handlers
  const handleAddTransactions = (newTxs: Omit<Transaction, 'id' | 'dateListed'>[]) => {
    const createdTransactions: Transaction[] = newTxs.map(tx => ({
      ...tx,
      id: crypto.randomUUID(),
      dateListed: new Date().toISOString(),
    }));
    setTransactions(prev => [...createdTransactions, ...prev]);
  };

  const handleAddExpense = (newExp: Omit<Expense, 'id'>) => {
    setExpenses(prev => [...prev, { ...newExp, id: crypto.randomUUID() }]);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const handleInitiateSale = (id: string) => {
    const item = transactions.find(t => t.id === id);
    if (item) {
      setSaleModalItem(item);
    }
  };

  const handleConfirmSale = (id: string, finalPrice: number, fees: number, platform: SalesPlatform) => {
    setTransactions(prev => prev.map(t => {
      if (t.id === id) {
        return { 
          ...t, 
          status: 'sold', 
          dateSold: new Date().toISOString(),
          sellPrice: finalPrice,
          sellFees: fees,
          platform: platform
        };
      }
      return t;
    }));
    setSaleModalItem(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cet article ?')) {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  // Data Management
  const handleExportCSV = () => {
    const headers = ['ID', 'Nom', 'Catégorie', 'Plateforme', 'Prix Achat', 'Frais Port Achat', 'Prix Vente', 'Frais Vente', 'Statut', 'Date Listé', 'Date Vendu'];
    const csvContent = [
      headers.join(','),
      ...transactions.map(t => [
        t.id,
        `"${t.name}"`,
        t.category,
        t.platform || '',
        t.buyPrice,
        t.buyShipping,
        t.sellPrice,
        t.sellFees,
        t.status,
        t.dateListed,
        t.dateSold || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `gemma_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const handleExportJSON = () => {
    const data = {
      transactions,
      expenses,
      monthlyGoal,
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `gemma_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const handleImportJSON = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.transactions && Array.isArray(data.transactions)) {
          if (window.confirm("Attention : Cette action va remplacer vos données actuelles. Continuer ?")) {
            setTransactions(data.transactions);
            if (data.expenses) setExpenses(data.expenses);
            if (data.monthlyGoal) setMonthlyGoal(data.monthlyGoal);
            alert("Données restaurées avec succès !");
            setIsSettingsOpen(false);
          }
        } else {
          alert("Format de fichier invalide.");
        }
      } catch (err) {
        alert("Erreur lors de la lecture du fichier.");
      }
    };
    reader.readAsText(file);
  };

  const handleImportCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    alert("Pour une sauvegarde complète, utilisez l'export JSON dans les paramètres.");
  };

  if (showSplash) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50">
        <div className="relative w-64 h-64 mb-8 animate-in zoom-in duration-1000">
           {/* Glow effect */}
           <div className="absolute inset-0 bg-brand-green/20 blur-[60px] rounded-full animate-pulse"></div>
           <img 
             src="https://i.imgur.com/yYj3GZ0.jpeg" 
             alt="GEMMA CNX" 
             className="relative z-10 w-full h-full object-contain drop-shadow-[0_0_30px_rgba(34,197,94,0.4)]" 
           />
        </div>
        <div className="w-48 h-1 bg-dark-800 rounded-full overflow-hidden">
          <div className="h-full bg-brand-green animate-progress rounded-full"></div>
        </div>
        <p className="mt-4 text-brand-green text-xs tracking-[0.3em] uppercase font-medium animate-pulse">Chargement</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-950 flex font-sans text-slate-200 selection:bg-brand-green selection:text-black animate-in fade-in duration-700">
      {/* Sidebar */}
      <aside className="w-72 bg-dark-900 border-r border-dark-700 flex-shrink-0 hidden md:flex flex-col relative overflow-hidden">
        {/* Glow effect behind logo */}
        <div className="absolute top-0 left-0 w-full h-64 bg-brand-green/5 blur-[100px] pointer-events-none"></div>

        <div className="p-8 flex flex-col items-center border-b border-dark-700 relative z-10">
          <div className="w-40 h-40 mb-2 relative group cursor-pointer transition-transform hover:scale-105">
             <img 
               src="https://i.imgur.com/yYj3GZ0.jpeg" 
               alt="GEMMA CNX Logo" 
               className="w-full h-full object-contain drop-shadow-[0_0_25px_rgba(34,197,94,0.15)]"
             />
          </div>
          <div className="text-center">
            <p className="text-[10px] text-brand-green font-bold tracking-[0.2em] uppercase">Resell Intelligence</p>
          </div>
        </div>

        <nav className="flex-1 p-6 space-y-3 relative z-10">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl transition-all duration-300 group ${
              activeTab === 'dashboard' 
                ? 'bg-gradient-to-r from-brand-green/10 to-transparent border-l-4 border-brand-green text-white' 
                : 'text-slate-400 hover:bg-dark-800 hover:text-white'
            }`}
          >
            <LayoutDashboard size={22} className={activeTab === 'dashboard' ? 'text-brand-green' : 'group-hover:text-brand-green transition-colors'} />
            <span className="font-medium tracking-wide">Tableau de bord</span>
          </button>
          
          <button
            onClick={() => setActiveTab('inventory')}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl transition-all duration-300 group ${
              activeTab === 'inventory' 
                ? 'bg-gradient-to-r from-brand-green/10 to-transparent border-l-4 border-brand-green text-white' 
                : 'text-slate-400 hover:bg-dark-800 hover:text-white'
            }`}
          >
            <List size={22} className={activeTab === 'inventory' ? 'text-brand-green' : 'group-hover:text-brand-green transition-colors'} />
            <span className="font-medium tracking-wide">Inventaire</span>
          </button>

          <div className="pt-4 mt-4 border-t border-dark-700 space-y-2">
            <button
              onClick={() => setIsCalculatorOpen(true)}
              className="w-full flex items-center gap-4 px-5 py-3 rounded-xl text-slate-400 hover:bg-dark-800 hover:text-brand-purple transition-all group"
            >
              <Calculator size={22} className="group-hover:text-brand-purple transition-colors" />
              <span className="font-medium tracking-wide">Simulateur</span>
            </button>
            <button
              onClick={() => setIsExpenseModalOpen(true)}
              className="w-full flex items-center gap-4 px-5 py-3 rounded-xl text-slate-400 hover:bg-dark-800 hover:text-red-500 transition-all group"
            >
              <Receipt size={22} className="group-hover:text-red-500 transition-colors" />
              <span className="font-medium tracking-wide">Frais Généraux</span>
            </button>
          </div>
        </nav>

        <div className="p-6 border-t border-dark-700 relative z-10">
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-dark-800 hover:bg-dark-700 text-slate-400 hover:text-white transition-all"
          >
            <Settings size={18} />
            <span className="text-sm font-medium">Paramètres</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-dark-900/90 backdrop-blur-md border-b border-dark-700 z-40 px-4 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <img src="https://i.imgur.com/yYj3GZ0.jpeg" alt="Logo" className="w-8 h-8 object-contain rounded-full" />
          <span className="font-bold text-white tracking-wide">GEMMA CNX</span>
        </div>
        <div className="flex gap-4">
           <button onClick={() => setIsCalculatorOpen(true)} className="text-slate-400">
             <Calculator size={24} />
           </button>
           <button onClick={() => setActiveTab('dashboard')} className={activeTab === 'dashboard' ? 'text-brand-green' : 'text-slate-400'}>
             <LayoutDashboard size={24} />
           </button>
           <button onClick={() => setActiveTab('inventory')} className={activeTab === 'inventory' ? 'text-brand-green' : 'text-slate-400'}>
             <List size={24} />
           </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen pt-20 md:pt-0 bg-premium-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          
          {/* Header Area */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
            <div>
              <h2 className="text-3xl font-bold text-white tracking-tight">
                {activeTab === 'dashboard' ? 'Vue d\'ensemble' : 'Gestion des Stocks'}
              </h2>
              <p className="text-slate-400 mt-2">
                {activeTab === 'dashboard' 
                  ? 'Suivez vos performances et analysez vos bénéfices.' 
                  : 'Gérez vos achats, vos ventes et votre inventaire.'}
              </p>
            </div>
            <div className="flex gap-3">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImportCSV} 
                accept=".csv" 
                className="hidden" 
              />
              <button
                onClick={handleExportCSV}
                className="bg-dark-800 hover:bg-dark-700 text-slate-300 px-4 py-3 rounded-xl border border-dark-700 flex items-center gap-2 transition-all"
                title="Exporter CSV"
              >
                <Download size={20} />
              </button>
              <button
                onClick={() => setIsFormOpen(true)}
                className="bg-brand-green hover:bg-emerald-500 text-black font-bold px-6 py-3 rounded-xl shadow-[0_0_20px_rgba(34,197,94,0.3)] hover:shadow-[0_0_30px_rgba(34,197,94,0.5)] flex items-center gap-2 transition-all active:scale-95"
              >
                <PlusCircle size={20} />
                Nouvelle Transaction
              </button>
            </div>
          </div>

          {/* Content */}
          {activeTab === 'dashboard' ? (
            <Dashboard 
              transactions={transactions} 
              expenses={expenses}
              monthlyGoal={monthlyGoal}
              onOpenSettings={() => setIsSettingsOpen(true)}
            />
          ) : (
            <TransactionList 
              transactions={transactions} 
              onMarkSold={handleInitiateSale}
              onDelete={handleDelete}
            />
          )}
        </div>
      </main>

      {/* Modals */}
      {isFormOpen && (
        <TransactionForm 
          onAdd={handleAddTransactions} 
          onClose={() => setIsFormOpen(false)} 
        />
      )}

      {isCalculatorOpen && (
        <FeeCalculator onClose={() => setIsCalculatorOpen(false)} />
      )}

      {isExpenseModalOpen && (
        <ExpenseModal 
          expenses={expenses}
          onAdd={handleAddExpense}
          onDelete={handleDeleteExpense}
          onClose={() => setIsExpenseModalOpen(false)}
        />
      )}

      {isSettingsOpen && (
        <SettingsModal 
          monthlyGoal={monthlyGoal}
          onUpdateGoal={setMonthlyGoal}
          onExportData={handleExportJSON}
          onImportData={handleImportJSON}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

      {saleModalItem && (
        <SaleModal 
          transaction={saleModalItem} 
          onConfirm={handleConfirmSale} 
          onClose={() => setSaleModalItem(null)} 
        />
      )}
    </div>
  );
};

export default App;