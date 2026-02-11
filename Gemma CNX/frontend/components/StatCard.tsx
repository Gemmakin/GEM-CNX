import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  color?: 'green' | 'purple' | 'blue' | 'slate';
}

export const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, trend, trendUp, color = 'green' }) => {
  const styles = {
    green: {
      iconBg: 'bg-brand-green/10',
      iconColor: 'text-brand-green',
      border: 'border-brand-green/20',
      glow: 'shadow-[0_0_20px_rgba(34,197,94,0.1)]'
    },
    purple: {
      iconBg: 'bg-brand-purple/10',
      iconColor: 'text-brand-purple',
      border: 'border-brand-purple/20',
      glow: 'shadow-[0_0_20px_rgba(139,92,246,0.1)]'
    },
    blue: {
      iconBg: 'bg-blue-500/10',
      iconColor: 'text-blue-500',
      border: 'border-blue-500/20',
      glow: 'shadow-[0_0_20px_rgba(59,130,246,0.1)]'
    },
    slate: {
      iconBg: 'bg-slate-700/30',
      iconColor: 'text-slate-400',
      border: 'border-slate-700/50',
      glow: ''
    }
  };

  const currentStyle = styles[color];

  return (
    <div className={`bg-dark-850 rounded-xl p-6 border ${currentStyle.border} ${currentStyle.glow} transition-all hover:translate-y-[-2px] bg-card-gradient`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${currentStyle.iconBg} ${currentStyle.iconColor}`}>
          <Icon size={24} />
        </div>
        {trend && (
          <span className={`text-sm font-medium ${trendUp ? 'text-brand-green' : 'text-red-500'} flex items-center bg-dark-900 px-2 py-1 rounded-md border border-dark-700`}>
            {trendUp ? '+' : ''}{trend}
          </span>
        )}
      </div>
      <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">{title}</h3>
      <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
    </div>
  );
};