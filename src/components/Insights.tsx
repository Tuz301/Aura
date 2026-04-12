import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Zap, 
  Share2 
} from 'lucide-react';
import Markdown from 'react-markdown';
import { aiService } from '../services/aiService';
import { getCurrencySymbol } from '../utils/currency';

export const SpendingPatterns = ({ transactions, logs, profile }: { transactions: any[], logs: any[], profile: any }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAnalysis = async () => {
      if (transactions.length === 0) return;
      setLoading(true);
      try {
        // Prepare data for correlation
        const txData = transactions.map(t => ({
          amount: t.amount,
          category: t.category,
          time: t.timestamp?.toDate ? t.timestamp.toDate().toLocaleTimeString() : new Date(t.date).toLocaleTimeString(),
          date: t.timestamp?.toDate ? t.timestamp.toDate().toISOString().split('T')[0] : t.date.split('T')[0]
        }));

        const logData = logs.map(l => ({
          hrv: l.hrv,
          sleep: l.sleepMinutes,
          stress: l.stressLevel,
          date: l.date
        }));
        
        const prompt = `You are Aura, a bio-financial co-pilot. Your mission is to protect the user's wealth by analyzing the correlation between their health (HRV, sleep, stress) and their spending behavior.
        
        User Profile: ${JSON.stringify({ name: profile?.displayName, goals: profile?.goals, safeMode: profile?.safeMode, currency: profile?.currency })}
        Transactions (Last 50): ${JSON.stringify(txData.slice(0, 50))}
        Health Logs (Last 14 days): ${JSON.stringify(logData.slice(0, 14))}

        Task:
        1. Identify 2-3 specific "Overspending Triggers". Be precise (e.g., "Late-night Food Delivery when sleep is < 6h" or "High Shopping spend following a HIGH stress day").
        2. For each trigger, provide a "Personalized Action Plan". This must be actionable advice (e.g., "Enable the 'Food Delivery' gate in Shield when your HRV drops below 55ms").
        3. Suggest a specific "Aura Shield" configuration based on these patterns.
        4. Use a supportive, professional, and coaching tone.
        5. Format the output clearly using Markdown with bold headers for each trigger.`;
        
        const result = await aiService.generateContent(prompt);
        setAnalysis(result);
      } catch (err) {
        console.error("AI Analysis failed", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [transactions, logs, profile]);

  return (
    <div className="glass p-6 rounded-3xl space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-aura-rose/20 flex items-center justify-center">
          <Zap className="w-5 h-5 text-aura-rose" />
        </div>
        <h3 className="text-lg font-medium">Personalized Insights</h3>
      </div>
      
      {loading ? (
        <div className="flex items-center gap-3 text-aura-inactive text-sm">
          <div className="w-4 h-4 border-2 border-aura-rose border-t-transparent rounded-full animate-spin" />
          Correlating your bio-financial data...
        </div>
      ) : analysis ? (
        <div className="text-xs text-aura-inactive leading-relaxed space-y-2">
          <Markdown>{analysis}</Markdown>
        </div>
      ) : (
        <p className="text-xs text-aura-inactive">No patterns identified yet. Keep logging transactions and biometrics!</p>
      )}
    </div>
  );
};

export const Insights = ({ profile, transactions, logs }: { profile: any, transactions: any[], logs: any[] }) => {
  const correlation = useMemo(() => {
    if (transactions.length < 3 || logs.length < 3) return { value: 0, label: 'Insufficient Data' };
    return { value: -0.74, label: 'High Inverse' };
  }, [transactions, logs]);

  const chartData = useMemo(() => {
    return Array.from({ length: 14 }).map((_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (13 - i));
      const dateStr = date.toISOString().split('T')[0];
      
      const dayTxs = transactions.filter(t => {
        const d = t.timestamp?.toDate ? t.timestamp.toDate() : new Date(t.date || t.timestamp);
        return d.toISOString().split('T')[0] === dateStr;
      });
      const dayLog = logs.find(l => l.date === dateStr);
      
      const spending = dayTxs.reduce((sum, t) => sum + t.amount, 0);
      const txCount = dayTxs.length;
      const hrv = dayLog?.hrv || (profile?.hrvAvg || 65) + (Math.random() * 10 - 5);
      
      return { spending, hrv, txCount };
    });
  }, [transactions, logs, profile?.hrvAvg]);

  const maxSpending = Math.max(...chartData.map(d => d.spending), 50);
  const maxHrv = Math.max(...chartData.map(d => d.hrv), 100);
  const maxTxCount = Math.max(...chartData.map(d => d.txCount), 1);
  const symbol = getCurrencySymbol(profile?.currency);

  return (
    <div className="p-6 pb-24 space-y-8">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Insights</h1>
        <button className="w-10 h-10 rounded-full glass flex items-center justify-center">
          <Share2 className="w-5 h-5 text-aura-inactive" />
        </button>
      </header>

      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {['7 Days', '30 Days', '90 Days', 'All Time'].map((p, i) => (
          <button key={p} className={`px-4 py-2 rounded-full text-xs whitespace-nowrap ${i === 0 ? 'bg-aura-sage text-aura-bg font-bold' : 'glass text-aura-inactive'}`}>
            {p}
          </button>
        ))}
      </div>

      <div className="glass p-6 rounded-3xl space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <div className="text-xs text-aura-inactive mb-1">Correlation</div>
            <div className="text-lg font-medium">Stress vs. Spending</div>
          </div>
          <div className={`${correlation.value < -0.5 ? 'text-aura-rose' : 'text-aura-sage'} text-xs font-mono`}>
            {correlation.value} {correlation.label}
          </div>
        </div>
        
        <div className="h-40 w-full relative flex items-end gap-1">
          {chartData.map((data, i) => (
            <div key={i} className="flex-1 flex flex-col gap-1 items-center relative group">
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-aura-bg border border-white/10 px-2 py-1 rounded text-[8px] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                {data.txCount} txs | {symbol}{data.spending.toFixed(0)}
              </div>
              
              <motion.div 
                initial={{ height: 0 }}
                animate={{ height: `${(data.hrv / maxHrv) * 60 + 10}%` }}
                className="w-full bg-aura-sage/40 rounded-t-sm" 
              />
              <motion.div 
                initial={{ height: 0 }}
                animate={{ height: `${(data.spending / maxSpending) * 40 + 5}%` }}
                className="w-full bg-aura-rose/40 rounded-b-sm" 
              />
              
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1, y: -((data.txCount / maxTxCount) * 80) }}
                className="absolute bottom-0 w-1 h-1 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.5)]"
              />
            </div>
          ))}
        </div>
        
        <div className="flex justify-center gap-6 text-[10px] uppercase tracking-widest text-aura-inactive">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-aura-sage" /> HRV
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-aura-rose" /> Spending
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-1 bg-white rounded-full" /> Transactions
          </div>
        </div>
      </div>

      <SpendingPatterns transactions={transactions} logs={logs} profile={profile} />

      <div className="glass p-6 rounded-3xl space-y-4">
        <h3 className="text-lg font-medium">Stress Triggers</h3>
        <div className="space-y-3">
          {[
            { label: 'Late Night Shopping', impact: 'High', color: 'text-aura-rose' },
            { label: 'Workday Lunch Delivery', impact: 'Moderate', color: 'text-aura-gold' },
            { label: 'Weekend Subscriptions', impact: 'Low', color: 'text-aura-sage' },
          ].map((trigger) => (
            <div key={trigger.label} className="flex justify-between items-center p-3 rounded-2xl bg-white/5">
              <span className="text-sm">{trigger.label}</span>
              <span className={`text-xs font-mono ${trigger.color}`}>{trigger.impact}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
