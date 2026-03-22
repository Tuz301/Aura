import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Zap, 
  Wallet, 
  BarChart3, 
  TrendingUp, 
  Brain 
} from 'lucide-react';

export const Shield = ({ profile, onToggleSafeMode, onToggleGate }: { profile: any, onToggleSafeMode: (v: boolean) => void, onToggleGate: (gate: string, v: boolean) => void }) => {
  const safeMode = profile?.safeMode ?? true;
  const gates = profile?.spendingGates || {
    'Food Delivery': true,
    'Shopping': true,
    'Groceries': false,
    'Gas': false
  };

  const stressLevel = useMemo(() => {
    if (profile?.hrvAvg < 50) return { label: 'HIGH', color: 'text-aura-rose', angle: 160 };
    if (profile?.hrvAvg < 70) return { label: 'MODERATE', color: 'text-aura-gold', angle: 100 };
    return { label: 'CALM', color: 'text-aura-sage', angle: 40 };
  }, [profile?.hrvAvg]);
  
  return (
    <div className="p-6 pb-24 space-y-8">
      <header className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Shield</h1>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] uppercase tracking-widest ${safeMode ? 'text-aura-sage' : 'text-aura-rose'}`}>
            {safeMode ? 'Active' : 'Disabled'}
          </span>
          <div className={`w-2 h-2 rounded-full ${safeMode ? 'bg-aura-sage animate-pulse' : 'bg-aura-rose'}`} />
        </div>
      </header>

      <div className="flex flex-col items-center py-8 glass rounded-3xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-aura-sage to-transparent opacity-50" />
        
        <div className="relative w-64 h-32 overflow-hidden mb-4">
          <svg viewBox="0 0 200 100" className="w-full h-full">
            <path d="M 20 90 A 80 80 0 0 1 180 90" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" strokeLinecap="round" />
            <motion.path 
              d="M 20 90 A 80 80 0 0 1 180 90" 
              fill="none" 
              stroke="var(--color-aura-sage)" 
              strokeWidth="12" 
              strokeLinecap="round" 
              strokeDasharray="251.2"
              initial={{ strokeDashoffset: 251.2 }}
              animate={{ strokeDashoffset: 251.2 - (stressLevel.angle / 180) * 251.2 }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
            <motion.line 
              x1="100" y1="90" x2="100" y2="20" 
              stroke="white" 
              strokeWidth="2" 
              initial={{ rotate: -80 }}
              animate={{ rotate: stressLevel.angle - 90 }}
              style={{ originX: '100px', originY: '90px' }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
            <circle cx="100" cy="90" r="4" fill="white" />
          </svg>
          <div className="absolute bottom-0 left-0 right-0 text-center">
            <div className={`text-2xl font-mono font-bold ${stressLevel.color}`}>{stressLevel.label}</div>
            <div className="text-[10px] text-aura-inactive uppercase">Current Stress Level</div>
          </div>
        </div>

        <button 
          onClick={() => onToggleSafeMode(!safeMode)}
          className={`mt-6 px-10 py-4 rounded-full font-bold text-sm transition-all duration-500 ${safeMode ? 'bg-aura-sage text-aura-bg' : 'glass text-white'}`}
        >
          {safeMode ? 'Deactivate Shield' : 'Activate Shield'}
        </button>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-medium">Spending Gates</h3>
        <div className="space-y-3">
          {[
            { label: 'Food Delivery', icon: Zap },
            { label: 'Shopping', icon: Wallet },
            { label: 'Groceries', icon: BarChart3 },
            { label: 'Gas', icon: TrendingUp },
          ].map((gate) => {
            const isActive = gates[gate.label] ?? false;
            return (
              <button 
                key={gate.label} 
                onClick={() => onToggleGate(gate.label, !isActive)}
                className="w-full glass p-4 rounded-2xl flex justify-between items-center hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isActive ? 'bg-aura-rose bg-opacity-20 text-aura-rose' : 'bg-aura-inactive bg-opacity-10 text-aura-inactive'}`}>
                    <gate.icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm">{gate.label}</span>
                </div>
                <div className={`w-10 h-5 rounded-full relative transition-colors ${isActive ? 'bg-aura-rose' : 'bg-aura-inactive/20'}`}>
                  <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isActive ? 'right-1' : 'left-1'}`} />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="glass p-5 rounded-2xl border-l-4 border-aura-gold">
        <div className="flex gap-3">
          <Brain className="w-5 h-5 text-aura-gold shrink-0" />
          <div>
            <h4 className="text-sm font-medium mb-1">AI Insight</h4>
            <p className="text-xs text-aura-inactive leading-relaxed">
              {stressLevel.label === 'CALM' 
                ? `Your HRV is ${profile?.hrvAvg || 65}ms, which is optimal. Safe Mode is currently protecting your long-term savings goal while you're in a peak recovery state.`
                : `Your stress level is ${stressLevel.label}. We've activated spending gates to protect your budget while your decision-making capacity is reduced.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
