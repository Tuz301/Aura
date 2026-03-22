import React, { useState } from 'react';
import { 
  ChevronRight, 
  LogOut, 
  Activity, 
  Moon, 
  Wallet,
  ShieldCheck,
  Trash2
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { getCurrencySymbol } from '../utils/currency';
import { CurrencyHelper } from './Savings';
import { PlaidLink } from './PlaidLink';
import { externalIntegrations } from '../services/externalIntegrations';

export const ProfileScreen = ({ onBack, profile, onOpenPrivacy, integrationStatus, onRefreshStatus }: { 
  onBack: () => void, 
  profile: any, 
  onOpenPrivacy: () => void,
  integrationStatus: { health: boolean, bank: boolean },
  onRefreshStatus: () => void
}) => {
  const [isConnectingHealth, setIsConnectingHealth] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const handleConnectHealth = async () => {
    setIsConnectingHealth(true);
    await externalIntegrations.connectHealth();
    setIsConnectingHealth(false);
    onRefreshStatus();
  };

  return (
    <div className="p-6 pb-24 space-y-8 min-h-screen bg-aura-bg">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 rounded-full glass flex items-center justify-center">
            <ChevronRight className="w-5 h-5 rotate-180" />
          </button>
          <h1 className="text-2xl font-bold">Profile</h1>
        </div>
        <button 
          onClick={handleSignOut}
          className="w-10 h-10 rounded-full glass flex items-center justify-center text-aura-rose"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <div className="flex flex-col items-center py-4">
        <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-br from-aura-sage via-aura-purple to-aura-gold mb-4">
          <div className="w-full h-full rounded-full bg-aura-bg flex items-center justify-center overflow-hidden">
             <div className="w-full h-full bg-gradient-to-br from-aura-sage to-aura-purple opacity-80" />
          </div>
        </div>
        <h2 className="text-xl font-bold">{profile?.displayName || 'User'}</h2>
        <p className="text-aura-inactive text-xs">{profile?.email}</p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Avg HRV', value: `${profile?.hrvAvg || 64}ms` },
          { label: 'Sleep', value: profile?.sleepAvg ? `${(profile.sleepAvg / 60).toFixed(1)}h` : '7.4h' },
          { label: 'Saved', value: `${getCurrencySymbol(profile?.currency)}${(profile?.savedTotal || 0).toLocaleString()}` },
        ].map((s) => (
          <div key={s.label} className="glass p-3 rounded-xl text-center">
            <div className="text-[8px] text-aura-inactive uppercase mb-1">{s.label}</div>
            <div className="text-sm font-mono font-bold">{s.value}</div>
            {s.label === 'Saved' && <CurrencyHelper amount={profile?.savedTotal || 0} currency={profile?.currency} />}
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <h3 className="text-[10px] uppercase tracking-widest text-aura-inactive px-2 mb-2">Connected Devices</h3>
        {[
          { id: 'health', name: 'Apple Health / Google Fit', status: integrationStatus.health ? 'Connected' : 'Disconnected', icon: Activity, lastSync: profile?.lastSync },
          { id: 'bank', name: 'Bank Account (Plaid)', status: integrationStatus.bank ? 'Connected' : 'Disconnected', icon: Wallet, lastSync: null },
        ].map((d) => (
          <div key={d.id} className="glass p-4 rounded-2xl flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                  <d.icon className="w-4 h-4 text-aura-inactive" />
                </div>
                <div>
                  <div className="text-sm font-medium">{d.name}</div>
                  {d.lastSync && (
                    <div className="text-[8px] text-aura-inactive uppercase tracking-widest">
                      Synced {new Date(d.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  )}
                </div>
              </div>
              <span className={`text-[10px] ${d.status === 'Connected' ? 'text-aura-sage' : 'text-aura-rose'}`}>{d.status}</span>
            </div>
            
            {d.status === 'Disconnected' && (
              d.id === 'bank' ? (
                <PlaidLink userId={profile?.uid} onSuccess={onRefreshStatus} />
              ) : (
                <button 
                  onClick={handleConnectHealth}
                  disabled={isConnectingHealth}
                  className="w-full py-2 bg-aura-sage text-white rounded-xl text-xs font-medium hover:bg-opacity-90 disabled:opacity-50"
                >
                  {isConnectingHealth ? 'Connecting...' : 'Connect Health Data'}
                </button>
              )
            )}
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <h3 className="text-[10px] uppercase tracking-widest text-aura-inactive px-2 mb-2">Preferences</h3>
        <div className="glass p-4 rounded-2xl flex justify-between items-center">
          <span className="text-sm">Currency</span>
          <select 
            value={profile?.currency || 'USD'} 
            onChange={async (e) => {
              try {
                await updateDoc(doc(db, 'users', profile.uid), { currency: e.target.value });
              } catch (err) {
                console.error('Update currency error:', err);
              }
            }}
            className="bg-transparent text-aura-sage text-sm outline-none border-none text-right"
          >
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
            <option value="JPY">JPY (¥)</option>
            <option value="CAD">CAD ($)</option>
            <option value="AUD">AUD ($)</option>
          </select>
        </div>
        {[
          { name: 'Haptic Feedback', active: true },
          { name: 'Biometric Lock', active: true },
          { name: 'Push Notifications', active: false },
        ].map((p) => (
          <div key={p.name} className="glass p-4 rounded-2xl flex justify-between items-center">
            <span className="text-sm">{p.name}</span>
            <div className={`w-10 h-5 rounded-full relative transition-colors ${p.active ? 'bg-aura-sage' : 'bg-aura-inactive/20'}`}>
              <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${p.active ? 'right-1' : 'left-1'}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <h3 className="text-[10px] uppercase tracking-widest text-aura-inactive px-2 mb-2">Account & Privacy</h3>
        <button 
          onClick={onOpenPrivacy}
          className="w-full glass p-4 rounded-2xl flex justify-between items-center text-left"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-4 h-4 text-aura-sage" />
            <span className="text-sm">Privacy & Legal</span>
          </div>
          <ChevronRight className="w-4 h-4 text-aura-inactive" />
        </button>
      </div>
    </div>
  );
};
