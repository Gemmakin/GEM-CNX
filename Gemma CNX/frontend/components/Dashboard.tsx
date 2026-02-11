import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { Wallet, TrendingUp, Package, DollarSign, Target, Globe, Receipt, Edit2 } from 'lucide-react';
import { Transaction, Expense, DashboardStats } from '../types';
import { StatCard } from './StatCard';
import { StockHealth } from './StockHealth';

interface DashboardProps {
  transactions: Transaction[];
  expenses: Expense[];
  monthlyGoal: number;
  onOpenSettings: () => void;
}

const COLORS = ['#22c55e', '#8b5cf6', '#3b82f6', '#f59e0b', '#ef4444', '#ec4899', '#6366f1'];

export const Dashboard: React.FC<DashboardProps> = ({ transactions, expenses, monthlyGoal, onOpenSettings }) => {
  
  const stats: DashboardStats = useMemo(() => {
    const soldItems = transactions.filter(t => t.status === 'sold');
    const listedItems = transactions.filter(t => t.status === 'listed');
    
    const totalRevenue = soldItems.reduce((acc, t) => acc + t.sellPrice, 0);
    const cogs = soldItems.reduce((acc, t) => acc + t.buyPrice + t.buyShipping + t.sellFees, 0);
    const grossProfit = totalRevenue - cogs;
    
    const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
    const netProfit = grossProfit - totalExpenses;
    
    const totalInvested = transactions.reduce((acc, t) => acc + t.buyPrice + t.buyShipping, 0);
    
    // ROI based on Gross Profit for item performance
    const roi = cogs > 0 ? (grossProfit / cogs) * 100 : 0;

    return {
      totalRevenue,
      grossProfit,
      netProfit,
      totalExpenses,
      totalInvested,
      itemsSold: soldItems.length,
      itemsListed: listedItems.length,
      roi
    };
  }, [transactions, expenses]);

  const currentMonthProfit = useMemo(() => {
    const now = new Date();
    // Item Profit
    const itemProfit = transactions
      .filter(t => t.status === 'sold' && t.dateSold)
      .filter(t => {
        const d = new Date(t.dateSold!);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((acc, t) => acc + (t.sellPrice - t.sellFees - (t.buyPrice + t.buyShipping)), 0);
    
    // Expenses this month
    const expensesCost = expenses
      .filter(e => {
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((acc, e) => acc + e.amount, 0);

    return itemProfit - expensesCost;
  }, [transactions, expenses]);

  const chartData = useMemo(() => {
    const data: Record<string, { name: string; revenue: number; profit: number }> = {};
    
    // Process Transactions
    transactions
      .filter(t => t.status === 'sold' && t.dateSold)
      .forEach(t => {
        const date = new Date(t.dateSold!);
        const key = `${date.getMonth() + 1}/${date.getFullYear()}`;
        if (!data[key]) {
          data[key] = { name: key, revenue: 0, profit: 0 };
        }
        data[key].revenue += t.sellPrice;
        data[key].profit += (t.sellPrice - t.sellFees - (t.buyPrice + t.buyShipping));
      });

    // Subtract Expenses from Profit in the corresponding month
    expenses.forEach(e => {
      const date = new Date(e.date);
      const key = `${date.getMonth() + 1}/${date.getFullYear()}`;
      if (data[key]) {
        data[key].profit -= e.amount;
      }
    });

    return Object.values(data).sort((a, b) => {
        const [ma, ya] = a.name.split('/').map(Number);
        const [mb, yb] = b.name.split('/').map(Number);
        return new Date(ya, ma).getTime() - new Date(yb, mb).getTime();
    });
  }, [transactions, expenses]);

  const categoryData = useMemo(() => {
    const data: Record<string, number> = {};
    transactions.forEach(t => {
      if (!data[t.category]) data[t.category] = 0;
      data[t.category] += 1;
    });
    return Object.keys(data).map(key => ({ name: key, value: data[key] }));
  }, [transactions]);

  const platformData = useMemo(() => {
    const data: Record<string, number> = {};
    transactions.filter(t => t.status === 'sold').forEach(t => {
      const p = t.platform || 'Autre';
      if (!data[p]) data[p] = 0;
      data[p] += 1;
    });
    return Object.keys(data).map(key => ({ name: key, value: data[key] }));
  }, [transactions]);

  const goalProgress = Math.min((currentMonthProfit / monthlyGoal) * 100, 100);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Top Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Chiffre d'Affaires" 
          value={`${stats.totalRevenue.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}`} 
          icon={Wallet} 
          color="purple"
        />
        <StatCard 
          title="Bénéfice Net (Réel)" 
          value={`${stats.netProfit.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}`} 
          icon={TrendingUp} 
          color={stats.netProfit >= 0 ? "green" : "slate"}
          trend={`${stats.roi.toFixed(1)}% ROI (Brut)`}
          trendUp={stats.roi > 0}
        />
        <StatCard 
          title="Frais Généraux" 
          value={`-${stats.totalExpenses.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}`} 
          icon={Receipt} 
          color="slate"
        />
        <StatCard 
          title="Ventes Totales" 
          value={stats.itemsSold.toString()} 
          icon={DollarSign} 
          color="blue"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-dark-850 p-6 rounded-xl border border-dark-700 shadow-lg bg-card-gradient">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <span className="w-1 h-6 bg-brand-green rounded-full"></span>
            Performance Financière (Net)
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f1f1f" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} tickFormatter={(value) => `${value}€`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', borderRadius: '8px', border: '1px solid #1f1f1f', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                  formatter={(value: number) => [`${value.toFixed(2)} €`, '']}
                />
                <Area type="monotone" dataKey="revenue" name="CA" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                <Area type="monotone" dataKey="profit" name="Bénéfice Net" stroke="#22c55e" strokeWidth={2} fillOpacity={1} fill="url(#colorProfit)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: Goal */}
        <div className="space-y-6">
          <div className="bg-dark-850 p-6 rounded-xl border border-dark-700 shadow-lg bg-card-gradient relative group">
            <button 
              onClick={onOpenSettings}
              className="absolute top-4 right-4 text-slate-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Edit2 size={16} />
            </button>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Target size={20} className="text-brand-purple" />
                  Objectif Mensuel
                </h3>
                <p className="text-xs text-slate-400 mt-1">Bénéfice Net ce mois-ci</p>
              </div>
              <div className="text-right">
                <span className={`text-xl font-bold ${currentMonthProfit >= 0 ? 'text-white' : 'text-red-500'}`}>
                  {currentMonthProfit.toFixed(0)}€
                </span>
                <span className="text-xs text-slate-500 block">/ {monthlyGoal}€</span>
              </div>
            </div>
            
            <div className="relative h-4 bg-dark-900 rounded-full overflow-hidden border border-dark-700">
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-to-r from-brand-purple to-brand-green transition-all duration-1000 ease-out"
                style={{ width: `${Math.max(0, goalProgress)}%` }}
              ></div>
            </div>
            <div className="mt-2 text-right">
              <span className="text-xs font-medium text-brand-green">{goalProgress.toFixed(0)}% complété</span>
            </div>
          </div>

          {/* Platform Distribution */}
          <div className="bg-dark-850 p-6 rounded-xl border border-dark-700 shadow-lg bg-card-gradient flex-1">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Globe size={20} className="text-blue-500" />
              Ventes par Plateforme
            </h3>
            <div className="h-40">
              {platformData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={platformData} layout="vertical">
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={80} tick={{fill: '#94a3b8', fontSize: 11}} axisLine={false} tickLine={false} />
                    <Tooltip 
                      cursor={{fill: 'transparent'}}
                      contentStyle={{ backgroundColor: '#0a0a0a', borderRadius: '8px', border: '1px solid #1f1f1f', color: '#fff' }}
                    />
                    <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500 text-sm italic">
                  Aucune vente enregistrée
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stock Health Section */}
      <StockHealth transactions={transactions} />

      {/* Bottom Row: Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-1 bg-dark-850 p-6 rounded-xl border border-dark-700 shadow-lg bg-card-gradient">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <span className="w-1 h-6 bg-brand-purple rounded-full"></span>
            Répartition Stock
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', borderRadius: '8px', border: '1px solid #1f1f1f', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {categoryData.map((entry, index) => (
                <div key={entry.name} className="flex items-center text-xs text-slate-400 bg-dark-900 px-2 py-1 rounded-md border border-dark-700">
                  <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                  {entry.name}
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Quick Actions / Tips Placeholder */}
        <div className="lg:col-span-2 bg-gradient-to-br from-brand-green/10 to-brand-purple/10 p-6 rounded-xl border border-dark-700 flex flex-col justify-center items-center text-center relative overflow-hidden">
           <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
           <div className="relative z-10 max-w-lg">
             <h3 className="text-2xl font-bold text-white mb-2">Boostez vos ventes</h3>
             <p className="text-slate-400 mb-6">Utilisez le simulateur de profit pour calculer vos marges avant d'acheter. Une bonne affaire se fait à l'achat, pas à la vente.</p>
             <div className="flex gap-4 justify-center">
                <div className="bg-dark-900/50 backdrop-blur px-4 py-2 rounded-lg border border-white/10">
                  <span className="block text-2xl font-bold text-brand-green">{stats.roi.toFixed(0)}%</span>
                  <span className="text-xs text-slate-400 uppercase tracking-wider">ROI Moyen</span>
                </div>
                <div className="bg-dark-900/50 backdrop-blur px-4 py-2 rounded-lg border border-white/10">
                  <span className="block text-2xl font-bold text-brand-purple">{stats.itemsSold}</span>
                  <span className="text-xs text-slate-400 uppercase tracking-wider">Ventes</span>
                </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};
