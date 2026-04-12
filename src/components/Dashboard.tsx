import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Activity, 
  Moon, 
  Wallet, 
  Zap, 
  Brain, 
  RefreshCw, 
  History, 
  Terminal, 
  Plus, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { getDocFromServer, doc } from 'firebase/firestore';
import { db } from '../firebase';
import firebaseConfig from '../../firebase-applet-config.json';
import { metrics } from '../services/metricsService';
import { logger } from '../services/logger';
import { getCurrencySymbol } from '../utils/currency';
import { Tab } from '../types';

export const BioScoreRing = ({ score, size = 168 }: { score: number, size?: number }) => {
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.05)"
          strokeWidth="12"
          fill="transparent"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="var(--color-aura-sage)"
          strokeWidth="12"
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-4xl font-mono font-bold">{score}</span>
        <span className="text-[10px] uppercase tracking-widest text-aura-inactive">Bio Score</span>
      </div>
    </div>
  );
};

export const StatCard = ({ icon: Icon, label, value, subValue, colorClass }: any) => (
  <motion.div 
    whileTap={{ scale: 0.98 }}
    className="glass p-4 rounded-2xl flex-1 min-w-[140px]"
  >
    <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-3 ${colorClass} bg-opacity-20`}>
      <Icon className={`w-4 h-4 ${colorClass.replace('bg-', 'text-')}`} />
    </div>
    <div className="text-xs text-aura-inactive mb-1">{label}</div>
    <div className="text-lg font-mono font-medium">{value}</div>
    <div className="text-[10px] text-aura-sage mt-1">{subValue}</div>
  </motion.div>
);

export const SystemStatus = ({ onClose }: { onClose: () => void }) => {
  const [metricsSummary, setMetricsSummary] = useState(metrics.getMetricsSummary());
  const [dbStatus, setDbStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [dbError, setDbError] = useState<string | null>(null);
  const logs = logger.getLogs().slice(-20).reverse();

  const checkConnection = async () => {
    setDbError(null);
    try {
      await getDocFromServer(doc(db, '_internal_', 'connection_test'));
      setDbStatus('connected');
      logger.info('Firebase connection check: SUCCESS');
    } catch (error: any) {
      setDbStatus('error');
      setDbError(error.message);
      logger.error(`Firebase connection check: FAILED - ${error.message}`);
    }
  };

  useEffect(() => {
    setTimeout(() => checkConnection(), 0);
    const interval = setInterval(() => {
      setMetricsSummary(metrics.getMetricsSummary());
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const maskValue = (val: string) => {
    if (!val) return 'MISSING';
    if (val.length <= 8) return '********';
    return `${val.substring(0, 4)}...${val.substring(val.length - 4)}`;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <div className="bg-aura-bg border border-aura-sage/20 rounded-3xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Terminal className="w-5 h-5 text-aura-sage" />
            <h2 className="text-xl font-bold text-white">System Observability</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors">
            <Plus className="w-6 h-6 text-aura-inactive rotate-45" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-aura-inactive uppercase tracking-widest">Firebase Diagnostics</h3>
              <button 
                onClick={checkConnection}
                className="text-[10px] text-aura-sage hover:underline flex items-center gap-1"
              >
                <RefreshCw className={`w-3 h-3 ${dbStatus === 'checking' ? 'animate-spin' : ''}`} />
                Re-check
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="glass p-4 rounded-2xl border border-white/5">
                <div className="text-[10px] text-aura-inactive uppercase mb-1">Connection Status</div>
                <div className="flex items-center gap-2">
                  {dbStatus === 'checking' && <div className="w-2 h-2 bg-aura-gold rounded-full animate-pulse" />}
                  {dbStatus === 'connected' && <CheckCircle2 className="w-4 h-4 text-aura-sage" />}
                  {dbStatus === 'error' && <AlertCircle className="w-4 h-4 text-aura-rose" />}
                  <span className={`text-sm font-bold ${
                    dbStatus === 'connected' ? 'text-aura-sage' : 
                    dbStatus === 'error' ? 'text-aura-rose' : 'text-aura-gold'
                  }`}>
                    {dbStatus.toUpperCase()}
                  </span>
                </div>
                {dbError && <div className="mt-2 text-[9px] text-aura-rose font-mono break-all">{dbError}</div>}
              </div>
              <div className="glass p-4 rounded-2xl border border-white/5">
                <div className="text-[10px] text-aura-inactive uppercase mb-1">Project ID</div>
                <div className="text-sm font-mono text-white">{maskValue(firebaseConfig.projectId)}</div>
              </div>
              <div className="glass p-4 rounded-2xl border border-white/5">
                <div className="text-[10px] text-aura-inactive uppercase mb-1">API Key</div>
                <div className="text-sm font-mono text-white">{maskValue(firebaseConfig.apiKey)}</div>
              </div>
              <div className="glass p-4 rounded-2xl border border-white/5">
                <div className="text-[10px] text-aura-inactive uppercase mb-1">Auth Domain</div>
                <div className="text-sm font-mono text-white">{maskValue(firebaseConfig.authDomain)}</div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-bold text-aura-inactive uppercase tracking-widest mb-4">Performance Metrics</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.entries(metricsSummary).map(([name, data]) => (
                <div key={name} className="glass p-4 rounded-2xl border border-white/5">
                  <div className="text-[10px] text-aura-inactive uppercase mb-1 truncate">{name.replace(/_/g, ' ')}</div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-lg font-bold text-white">{data.avg.toFixed(1)}</span>
                    <span className="text-[10px] text-aura-inactive">avg</span>
                    <span className="ml-auto text-[10px] text-aura-sage">max: {data.max.toFixed(0)}ms</span>
                  </div>
                </div>
              ))}
              {Object.keys(metricsSummary).length === 0 && (
                <div className="col-span-2 text-center py-8 text-aura-inactive text-sm italic">No metrics recorded yet.</div>
              )}
            </div>
          </section>

          <section>
            <h3 className="text-xs font-bold text-aura-inactive uppercase tracking-widest mb-4">Recent Logs</h3>
            <div className="space-y-2">
              {logs.map((log, i) => (
                <div key={i} className="text-[11px] font-mono p-2 rounded bg-black/20 border border-white/5 flex gap-3">
                  <span className="text-aura-inactive shrink-0">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  <span className={`font-bold shrink-0 ${
                    log.level === 'error' ? 'text-aura-rose' : 
                    log.level === 'warn' ? 'text-aura-gold' : 'text-aura-sage'
                  }`}>
                    {log.level.toUpperCase()}
                  </span>
                  <span className="text-white/80 break-all">{log.message}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
};

export const Dashboard = ({ onNavigate, profile, transactions, onLogBiometrics, isSyncing, onSync, onOpenSystemStatus }: { 
  onNavigate: (t: Tab) => void, 
  profile: any, 
  transactions: any[], 
  onLogBiometrics: () => void,
  isSyncing: boolean,
  onSync: () => void,
  onOpenSystemStatus: () => void
}) => {
  const symbol = getCurrencySymbol(profile?.currency);
  const todaySpending = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return transactions
      .filter(t => {
        const date = t.timestamp?.toDate ? t.timestamp.toDate() : new Date(t.date || t.timestamp);
        return date >= today && t.status !== 'earned';
      })
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  const lastSyncText = useMemo(() => {
    if (!profile?.lastSync) return 'Never synced';
    const date = new Date(profile.lastSync);
    const now = new Date();
    const diffMin = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  }, [profile]);

  return (
    <div className="p-6 pb-24 space-y-8">
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-bold">Good morning, {profile?.displayName?.split(' ')[0] || 'User'}</h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-aura-inactive text-xs">Last synced: {lastSyncText}</p>
            {isSyncing && (
              <div className="flex items-center gap-1">
                <RefreshCw className="w-3 h-3 text-aura-sage animate-spin" />
                <span className="text-[10px] text-aura-sage uppercase tracking-widest">Syncing...</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={onOpenSystemStatus}
            className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-all group"
            title="System Health"
          >
            <Zap className="w-5 h-5 text-aura-sage group-hover:scale-110 transition-transform" />
          </button>
          <button 
            onClick={onSync} 
            disabled={isSyncing}
            className={`w-10 h-10 rounded-full glass flex items-center justify-center transition-all ${isSyncing ? 'opacity-50' : 'hover:bg-white/10'}`}
          >
            <RefreshCw className={`w-5 h-5 ${isSyncing ? 'text-aura-sage animate-spin' : 'text-aura-inactive'}`} />
          </button>
          <button onClick={() => onNavigate('activity')} className="w-10 h-10 rounded-full glass flex items-center justify-center">
            <History className="w-5 h-5 text-aura-inactive" />
          </button>
          <button onClick={() => onNavigate('profile')} className="w-10 h-10 rounded-full glass flex items-center justify-center overflow-hidden">
            <div className="w-full h-full bg-gradient-to-br from-aura-sage to-aura-purple opacity-80" />
          </button>
        </div>
      </header>

      <div className="flex flex-col items-center justify-center py-4">
        <BioScoreRing score={profile?.bioScore || 84} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard 
          icon={Activity} 
          label="HRV" 
          value={`${profile?.hrvAvg || 68} ms`} 
          subValue="+4% from avg" 
          colorClass="bg-aura-sage" 
        />
        <StatCard 
          icon={Moon} 
          label="Sleep" 
          value={profile?.sleepAvg ? `${Math.floor(profile.sleepAvg / 60)}h ${profile.sleepAvg % 60}m` : "7h 20m"} 
          subValue="Optimal" 
          colorClass="bg-aura-purple" 
        />
        <StatCard 
          icon={Wallet} 
          label="Spending" 
          value={`${symbol}${todaySpending.toFixed(2)}`} 
          subValue="Safe Zone" 
          colorClass="bg-aura-gold" 
        />
        <StatCard 
          icon={Brain} 
          label="Stress" 
          value={(profile?.hrvAvg || 65) < 50 ? "High" : (profile?.hrvAvg || 65) < 70 ? "Moderate" : "Low"} 
          subValue={(profile?.hrvAvg || 65) < 50 ? "Elevated" : (profile?.hrvAvg || 65) < 70 ? "Steady" : "Calm state"} 
          colorClass={(profile?.hrvAvg || 65) < 50 ? "bg-aura-rose" : (profile?.hrvAvg || 65) < 70 ? "bg-aura-gold" : "bg-aura-sage"} 
        />
      </div>

      <div className="glass p-5 rounded-2xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-medium">Safe Mode</h3>
          <div className={`w-10 h-5 rounded-full relative transition-colors ${profile?.safeMode ? 'bg-aura-sage' : 'bg-aura-inactive/20'}`}>
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${profile?.safeMode ? 'right-1' : 'left-1'}`} />
          </div>
        </div>
        <p className="text-xs text-aura-inactive leading-relaxed">
          {profile?.safeMode 
            ? `Shield is active. We've restricted non-essential spending categories because your HRV (${profile?.hrvAvg || 65}ms) indicates elevated stress.`
            : "Shield is inactive. Your biometric markers indicate a high capacity for decision-making today."}
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-medium">Quick Actions</h3>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
          <button onClick={onLogBiometrics} className="glass px-4 py-2 rounded-full text-xs whitespace-nowrap text-aura-sage hover:text-white transition-colors border border-aura-sage/20">
            Log Biometrics
          </button>
          {['Meditation', 'Check Stress', 'View History', 'Log Mood'].map((action) => (
            <button key={action} className="glass px-4 py-2 rounded-full text-xs whitespace-nowrap text-aura-inactive hover:text-white transition-colors">
              {action}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
