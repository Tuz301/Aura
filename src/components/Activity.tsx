import React, { useState, useMemo } from 'react';
import { 
  ChevronRight, 
  Plus, 
  Search, 
  Zap, 
  TrendingUp, 
  Wallet 
} from 'lucide-react';
import { getCurrencySymbol } from '../utils/currency';

export const ActivityScreen = ({ onBack, transactions, onAddTransaction, profile }: { onBack: () => void, transactions: any[], onAddTransaction: () => void, profile: any }) => {
  const [filter, setFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const symbol = getCurrencySymbol(profile?.currency);
  
  const filteredTransactions = useMemo(() => {
    let result = transactions;
    if (filter !== 'All') {
      result = result.filter(t => t.status.toLowerCase() === filter.toLowerCase());
    }
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(t => 
        t.merchant.toLowerCase().includes(query) || 
        t.category.toLowerCase().includes(query)
      );
    }
    return result;
  }, [transactions, filter, searchQuery]);

  const groupedTransactions = useMemo(() => {
    const groups: { [key: string]: any[] } = {};
    filteredTransactions.forEach(t => {
      const date = t.timestamp?.toDate ? t.timestamp.toDate() : new Date(t.date || t.timestamp);
      const today = new Date();
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);

      let dayLabel = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (date.toDateString() === today.toDateString()) dayLabel = 'Today';
      else if (date.toDateString() === yesterday.toDateString()) dayLabel = 'Yesterday';

      if (!groups[dayLabel]) groups[dayLabel] = [];
      groups[dayLabel].push(t);
    });
    return groups;
  }, [filteredTransactions]);
  
  return (
    <div className="p-6 pb-24 space-y-6 min-h-screen bg-aura-bg">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 rounded-full glass flex items-center justify-center">
            <ChevronRight className="w-5 h-5 rotate-180" />
          </button>
          <h1 className="text-2xl font-bold">Activity</h1>
        </div>
        <button onClick={onAddTransaction} className="w-10 h-10 rounded-full glass flex items-center justify-center text-aura-sage">
          <Plus className="w-5 h-5" />
        </button>
      </header>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-aura-inactive" />
        <input 
          type="text" 
          placeholder="Search transactions..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full glass py-3 pl-12 pr-4 rounded-2xl text-sm focus:outline-none focus:ring-1 focus:ring-aura-sage/50"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {['All', 'Blocked', 'Allowed', 'Earned'].map((f) => (
          <button 
            key={f} 
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-full text-xs whitespace-nowrap transition-all ${filter === f ? 'bg-aura-sage text-aura-bg font-bold' : 'glass text-aura-inactive'}`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {Object.entries(groupedTransactions).map(([day, txs]) => (
          <div key={day} className="space-y-3">
            <h3 className="text-[10px] uppercase tracking-widest text-aura-inactive px-2">{day}</h3>
            <div className="space-y-2">
              {txs.map((t) => (
                <div key={t.id} className="glass p-4 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center 
                      ${t.status === 'blocked' ? 'bg-aura-rose/10 text-aura-rose' : 
                        t.status === 'earned' ? 'bg-aura-sage/10 text-aura-sage' : 
                        'bg-white/5 text-white'}`}>
                      {t.status === 'blocked' ? <Zap className="w-4 h-4" /> : 
                       t.status === 'earned' ? <TrendingUp className="w-4 h-4" /> : 
                       <Wallet className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{t.merchant}</div>
                      <div className="text-[10px] text-aura-inactive">{t.category}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-mono font-medium ${t.status === 'earned' ? 'text-aura-sage' : t.status === 'blocked' ? 'text-aura-rose' : 'text-white'}`}>
                      {t.status === 'earned' ? '+' : t.status === 'blocked' ? '' : '-'}{symbol}{t.amount.toFixed(2)}
                    </div>
                    <div className={`text-[8px] uppercase tracking-tighter ${t.status === 'blocked' ? 'text-aura-rose' : 'text-aura-inactive'}`}>
                      {t.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
