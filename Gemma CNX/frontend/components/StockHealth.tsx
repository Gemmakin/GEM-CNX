import React, { useMemo } from 'react';
import { AlertTriangle, Clock, RefreshCw } from 'lucide-react';
import { Transaction } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface StockHealthProps {
  transactions: Transaction[];
}

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444'];

export const StockHealth: React.FC<StockHealthProps> = ({ transactions }) => {
  
  const { agingData, staleItems, avgDaysToSell } = useMemo(() => {
    const listed = transactions.filter(t => t.status === 'listed');
    const sold = transactions.filter(t => t.status === 'sold' && t.dateSold);
    const now = new Date();

    // Aging Analysis
    const buckets = {
      '0-30j': 0,
      '30-60j': 0,
      '60-90j': 0,
      '90j+': 0
    };

    const stale: Transaction[] = [];

    listed.forEach(t => {
      const listedDate = new Date(t.dateListed);
      const diffTime = Math.abs(now.getTime() - listedDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays <= 30) buckets['0-30j']++;
      else if (diffDays <= 60) buckets['30-60j']++;
      else if (diffDays <= 90) buckets['60-90j']++;
      else {
        buckets['90j+']++;
        stale.push(t);
      }
    });

    const chartData = [
      { name: '< 30 jours', value: buckets['0-30j'] },
      { name: '30-60 jours', value: buckets['30-60j'] },
      { name: '60-90 jours', value: buckets['60-90j'] },
      { name: '> 90 jours', value: buckets['90j+'] },
    ].filter(d => d.value > 0);

    // Avg Days to Sell
    let totalDays = 0;
    sold.forEach(t => {
      const listedDate = new Date(t.dateListed);
      const soldDate = new Date(t.dateSold!);
      const diffTime = Math.abs(soldDate.getTime() - listedDate.getTime());
      totalDays += Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    });
    const avg = sold.length > 0 ? Math.round(totalDays / sold.length) : 0;

    return { 
      agingData: chartData, 
      staleItems: stale.sort((a, b) => new Date(a.dateListed).getTime() - new Date(b.dateListed).getTime()).slice(0, 3),
      avgDaysToSell: avg
    };
  }, [transactions]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Aging Chart */}
      <div className="bg-dark-850 p-6 rounded-xl border border-dark-700 shadow-lg bg-card-gradient">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Clock size={20} className="text-brand-purple" />
          Ancienneté du Stock
        </h3>
        <div className="flex items-center">
          <div className="h-40 w-40 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={agingData}
                  cx="50%"
                  cy="50%"
                  innerRadius={35}
                  outerRadius={50}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {agingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0a0a0a', borderRadius: '8px', border: '1px solid #1f1f1f', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="ml-6 space-y-2 flex-1">
            <div className="flex justify-between items-center bg-dark-900/50 p-2 rounded border border-dark-700">
              <span className="text-xs text-slate-400">Rotation Moyenne</span>
              <span className="text-sm font-bold text-white flex items-center gap-1">
                <RefreshCw size={12} className="text-brand-green" />
                {avgDaysToSell} jours
              </span>
            </div>
            <div className="text-xs text-slate-500">
              Temps moyen pour vendre un article une fois listé.
            </div>
          </div>
        </div>
      </div>

      {/* Stale Items Alert */}
      <div className="bg-dark-850 p-6 rounded-xl border border-dark-700 shadow-lg bg-card-gradient flex flex-col">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <AlertTriangle size={20} className="text-amber-500" />
          Articles Dormants (>90j)
        </h3>
        
        {staleItems.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-slate-500 text-sm italic">
            Votre stock est sain. Aucun article ancien.
          </div>
        ) : (
          <div className="space-y-3">
            {staleItems.map(item => {
               const days = Math.ceil((new Date().getTime() - new Date(item.dateListed).getTime()) / (1000 * 60 * 60 * 24));
               return (
                <div key={item.id} className="flex justify-between items-center border-b border-dark-700 pb-2 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-slate-200 truncate max-w-[150px]">{item.name}</p>
                    <p className="text-[10px] text-slate-500">Listé le {new Date(item.dateListed).toLocaleDateString()}</p>
                  </div>
                  <span className="text-xs font-bold text-amber-500 bg-amber-500/10 px-2 py-1 rounded">
                    {days} jours
                  </span>
                </div>
               );
            })}
            {staleItems.length > 0 && (
              <p className="text-[10px] text-slate-500 mt-2 text-center">
                Conseil : Baissez le prix ou changez les photos de ces articles.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
