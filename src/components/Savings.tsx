import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  RefreshCw, 
  ArrowUpRight, 
  Wallet 
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { getCurrencySymbol } from '../utils/currency';

export const CurrencyHelper = ({ amount, currency }: { amount: number, currency: string }) => {
  const [showUSD, setShowUSD] = useState(false);
  
  if (!currency || currency === 'USD') return null;

  const rates: { [key: string]: number } = {
    'EUR': 0.92,
    'GBP': 0.79,
    'JPY': 150,
    'CAD': 1.35,
    'AUD': 1.52,
  };

  const rate = rates[currency] || 1;
  const usdAmount = amount / rate;

  return (
    <button 
      onClick={() => setShowUSD(!showUSD)}
      className="text-[10px] text-aura-inactive mt-1 flex items-center gap-1 justify-center hover:text-aura-sage transition-colors mx-auto"
    >
      <RefreshCw className={`w-3 h-3 ${showUSD ? 'rotate-180' : ''} transition-transform duration-500`} />
      {showUSD 
        ? `Approx. $${usdAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`
        : `Tap to see USD equivalent`
      }
    </button>
  );
};

export const Savings = ({ profile, goals, rules, onAddGoal, onAddRule, onEditRule, onToggleRule }: { 
  profile: any, 
  goals: any[], 
  rules: any[], 
  onAddGoal: () => void,
  onAddRule: () => void,
  onEditRule: (rule: any) => void,
  onToggleRule: (id: string, active: boolean) => void
}) => {
  const symbol = getCurrencySymbol(profile?.currency);
  const totalSaved = goals.reduce((sum, g) => sum + g.currentAmount, 0);
  const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const progress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;
  const remaining = Math.max(0, totalTarget - totalSaved);

  const chartData = [
    { name: 'Saved', value: totalSaved, color: 'var(--color-aura-gold)' },
    { name: 'Remaining', value: remaining, color: 'rgba(255,255,255,0.05)' }
  ];

  return (
    <div className="p-6 pb-24 space-y-8">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Savings</h1>
        <button 
          onClick={onAddGoal}
          className="w-10 h-10 rounded-full glass flex items-center justify-center"
        >
          <Plus className="w-5 h-5 text-aura-sage" />
        </button>
      </header>

      <div className="glass p-8 rounded-[40px] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-aura-gold/10 blur-3xl rounded-full -mr-16 -mt-16" />
        
        <div className="flex flex-col items-center">
          <div className="relative w-48 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={80}
                  paddingAngle={0}
                  dataKey="value"
                  startAngle={90}
                  endAngle={-270}
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-3xl font-mono font-bold text-aura-gold">{progress.toFixed(0)}%</div>
              <div className="text-[10px] text-aura-inactive uppercase tracking-widest">Progress</div>
            </div>
          </div>

          <div className="mt-6 text-center">
            <div className="text-xs text-aura-inactive uppercase tracking-widest mb-1">Total Saved</div>
            <div className="text-4xl font-mono font-bold">{symbol}{totalSaved.toLocaleString()}</div>
            <CurrencyHelper amount={totalSaved} currency={profile?.currency} />
            
            <div className="mt-6 grid grid-cols-2 gap-8 border-t border-white/5 pt-6 w-full">
              <div className="text-center">
                <div className="text-[10px] text-aura-inactive uppercase mb-1">Target</div>
                <div className="text-sm font-mono">{symbol}{totalTarget.toLocaleString()}</div>
              </div>
              <div className="text-center">
                <div className="text-[10px] text-aura-inactive uppercase mb-1">Remaining</div>
                <div className="text-sm font-mono text-aura-rose">{symbol}{remaining.toLocaleString()}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-bold uppercase tracking-widest text-aura-inactive">Automations</h3>
          <button 
            onClick={onAddRule}
            className="text-[10px] text-aura-sage uppercase font-bold tracking-widest flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> Add
          </button>
        </div>
        <div className="grid grid-cols-1 gap-3">
          {rules.length === 0 && (
            <div className="glass p-4 rounded-2xl text-xs text-aura-inactive italic text-center">
              No automation rules set up.
            </div>
          )}
          {rules.map(rule => (
            <div key={rule.id} className="glass p-4 rounded-2xl flex items-center justify-between">
              <div 
                className="flex items-center gap-3 cursor-pointer flex-1"
                onClick={() => onEditRule(rule)}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${rule.active ? 'bg-aura-sage/20 text-aura-sage' : 'bg-white/5 text-aura-inactive'}`}>
                  {rule.type === 'roundup' ? <RefreshCw className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                </div>
                <div>
                  <div className="text-sm font-medium capitalize">{rule.type} Savings</div>
                  <div className="text-[10px] text-aura-inactive">
                    {rule.type === 'roundup' ? 'Save the change on every purchase' : `${rule.frequency} deposit of ${symbol}${rule.amount}`}
                  </div>
                </div>
              </div>
              <button 
                onClick={() => onToggleRule(rule.id, !rule.active)}
                className={`w-12 h-6 rounded-full transition-colors relative ${rule.active ? 'bg-aura-sage' : 'bg-white/10'}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${rule.active ? 'right-1' : 'left-1'}`} />
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-widest text-aura-inactive">Goals</h3>
        <div className="space-y-4">
          {goals.map((goal) => {
            const goalProgress = (goal.currentAmount / goal.targetAmount) * 100;
            return (
              <div key={goal.id} className="glass p-5 rounded-2xl">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="text-sm font-medium">{goal.name}</h4>
                    <p className="text-[10px] text-aura-inactive mt-1">Target: {symbol}{goal.targetAmount.toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-mono font-bold">{symbol}{goal.currentAmount.toLocaleString()}</div>
                    <div className="text-[10px] text-aura-sage mt-1">{goalProgress.toFixed(0)}%</div>
                  </div>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${goalProgress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-aura-gold"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
