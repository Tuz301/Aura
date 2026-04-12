import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { getCurrencySymbol } from '../utils/currency';

export const LogBiometricsModal = ({ onClose, onSave }: { onClose: () => void, onSave: (data: any) => void }) => {
  const [hrv, setHrv] = useState(65);
  const [sleep, setSleep] = useState(440);
  const [stress, setStress] = useState<'CALM' | 'MODERATE' | 'HIGH'>('CALM');

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-end justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        className="w-full max-w-md glass p-8 rounded-t-[40px] space-y-6"
      >
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Log Biometrics</h2>
          <button onClick={onClose} className="text-aura-inactive hover:text-white">Close</button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-aura-inactive uppercase mb-2 block">HRV (ms)</label>
            <input 
              type="number" 
              value={hrv} 
              onChange={(e) => setHrv(Number(e.target.value))}
              className="w-full glass p-4 rounded-2xl text-lg font-mono"
            />
          </div>
          <div>
            <label className="text-xs text-aura-inactive uppercase mb-2 block">Sleep (minutes)</label>
            <input 
              type="number" 
              value={sleep} 
              onChange={(e) => setSleep(Number(e.target.value))}
              className="w-full glass p-4 rounded-2xl text-lg font-mono"
            />
          </div>
          <div>
            <label className="text-xs text-aura-inactive uppercase mb-2 block">Stress Level</label>
            <div className="flex gap-2">
              {['CALM', 'MODERATE', 'HIGH'].map((s) => (
                <button 
                  key={s} 
                  onClick={() => setStress(s as any)}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${stress === s ? 'bg-aura-sage text-aura-bg' : 'glass text-aura-inactive'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button 
          onClick={() => {
            if (hrv <= 0 || sleep <= 0) return;
            onSave({ hrv, sleepMinutes: sleep, stressLevel: stress, date: new Date().toISOString().split('T')[0] });
          }}
          disabled={hrv <= 0 || sleep <= 0}
          className="w-full py-4 bg-aura-sage text-aura-bg rounded-2xl font-bold disabled:opacity-50"
        >
          Save Log
        </button>
      </motion.div>
    </motion.div>
  );
};

export const AddGoalModal = ({ onClose, onSave, profile }: { onClose: () => void, onSave: (data: any) => void, profile: any }) => {
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [category, setCategory] = useState('Emergency');
  const [deadline, setDeadline] = useState('');
  const symbol = getCurrencySymbol(profile?.currency);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-end justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        className="w-full max-w-md glass p-8 rounded-t-[40px] space-y-6"
      >
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">New Savings Goal</h2>
          <button onClick={onClose} className="text-aura-inactive hover:text-white">Close</button>
        </div>

        <div className="space-y-4">
          <input 
            type="text" 
            placeholder="Goal Name (e.g. Hawaii Trip)" 
            value={name} 
            onChange={(e) => setName(e.target.value)}
            className="w-full glass p-4 rounded-2xl text-sm"
          />
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-aura-inactive font-mono">{symbol}</span>
            <input 
              type="number" 
              placeholder="Target Amount" 
              value={targetAmount} 
              onChange={(e) => setTargetAmount(e.target.value)}
              className="w-full glass p-4 pl-8 rounded-2xl text-lg font-mono"
            />
          </div>
          <select 
            value={category} 
            onChange={(e) => setCategory(e.target.value)}
            className="w-full glass p-4 rounded-2xl text-sm appearance-none"
          >
            {['Emergency', 'Travel', 'Education', 'Investment', 'Other'].map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input 
            type="date" 
            value={deadline} 
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full glass p-4 rounded-2xl text-sm"
          />
        </div>

        <button 
          onClick={() => {
            if (!name || !targetAmount || Number(targetAmount) <= 0) return;
            onSave({ name, targetAmount: Number(targetAmount), category, deadline, currentAmount: 0 });
          }}
          disabled={!name || !targetAmount || Number(targetAmount) <= 0}
          className="w-full py-4 bg-aura-sage text-aura-bg rounded-2xl font-bold disabled:opacity-50"
        >
          Create Goal
        </button>
      </motion.div>
    </motion.div>
  );
};

export const AddTransactionModal = ({ onClose, onSave }: { onClose: () => void, onSave: (data: any) => void }) => {
  const [merchant, setMerchant] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Shopping');
  const [status, setStatus] = useState<'allowed' | 'blocked' | 'earned'>('allowed');

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-end justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        className="w-full max-w-md glass p-8 rounded-t-[40px] space-y-6"
      >
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Add Transaction</h2>
          <button onClick={onClose} className="text-aura-inactive hover:text-white">Close</button>
        </div>

        <div className="space-y-4">
          <input 
            type="text" 
            placeholder="Merchant" 
            value={merchant} 
            onChange={(e) => setMerchant(e.target.value)}
            className="w-full glass p-4 rounded-2xl text-sm"
          />
          <input 
            type="number" 
            placeholder="Amount" 
            value={amount} 
            onChange={(e) => setAmount(e.target.value)}
            className="w-full glass p-4 rounded-2xl text-lg font-mono"
          />
          <select 
            value={category} 
            onChange={(e) => setCategory(e.target.value)}
            className="w-full glass p-4 rounded-2xl text-sm appearance-none"
          >
            {['Shopping', 'Food Delivery', 'Groceries', 'Gas', 'Bonus'].map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <div className="flex gap-2">
            {['allowed', 'blocked', 'earned'].map((s) => (
              <button 
                key={s} 
                onClick={() => setStatus(s as any)}
                className={`flex-1 py-3 rounded-xl text-[10px] uppercase font-bold transition-all ${status === s ? 'bg-aura-sage text-aura-bg' : 'glass text-aura-inactive'}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <button 
          onClick={() => {
            if (!merchant || !amount || Number(amount) <= 0) return;
            onSave({ merchant, amount: Number(amount), category, status });
          }}
          disabled={!merchant || !amount || Number(amount) <= 0}
          className="w-full py-4 bg-aura-sage text-aura-bg rounded-2xl font-bold disabled:opacity-50"
        >
          Add Transaction
        </button>
      </motion.div>
    </motion.div>
  );
};

interface AddRuleModalProps {
  onClose: () => void;
  onSave: (data: any) => void;
  onDelete?: (id: string) => void;
  editingRule?: any;
  goals: any[];
  profile: any;
}

export const AddRuleModal = ({ onClose, onSave, onDelete, editingRule, goals, profile }: AddRuleModalProps) => {
  const [type, setType] = useState<'roundup' | 'recurring'>(editingRule?.type || 'roundup');
  const [amount, setAmount] = useState(editingRule?.amount?.toString() || '');
  const [frequency, setFrequency] = useState(editingRule?.frequency || 'daily');
  const [targetGoalId, setTargetGoalId] = useState(editingRule?.targetGoalId || '');
  const symbol = getCurrencySymbol(profile?.currency);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-aura-bg/80 backdrop-blur-sm"
    >
      <motion.div 
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        exit={{ y: 100 }}
        className="w-full max-w-md glass p-8 rounded-[40px] space-y-6 relative"
      >
        <button onClick={onClose} className="absolute top-6 right-6 text-aura-inactive hover:text-white">
          <Plus className="w-6 h-6 rotate-45" />
        </button>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold">{editingRule ? 'Edit Rule' : 'New Auto Save'}</h2>
          <p className="text-xs text-aura-inactive">Automate your savings based on your behavior.</p>
        </div>

        <div className="space-y-4">
          <div className="flex gap-2 p-1 glass rounded-2xl">
            {['roundup', 'recurring'].map((t) => (
              <button 
                key={t} 
                onClick={() => setType(t as any)}
                className={`flex-1 py-3 rounded-xl text-[10px] uppercase font-bold transition-all ${type === t ? 'bg-aura-sage text-aura-bg' : 'text-aura-inactive hover:text-white'}`}
              >
                {t.replace('_', ' ')}
              </button>
            ))}
          </div>

          {type === 'recurring' && (
            <div className="space-y-2">
              <label className="text-[10px] text-aura-inactive uppercase tracking-widest ml-1">Amount ({symbol})</label>
              <input 
                type="number" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-aura-gold font-mono text-xl focus:outline-none focus:border-aura-gold/50"
                placeholder="0.00"
              />
            </div>
          )}

          {type === 'recurring' && (
            <div className="space-y-2">
              <label className="text-[10px] text-aura-inactive uppercase tracking-widest ml-1">Frequency</label>
              <div className="grid grid-cols-3 gap-2">
                {['daily', 'weekly', 'monthly'].map((f) => (
                  <button 
                    key={f} 
                    onClick={() => setFrequency(f as any)}
                    className={`py-3 rounded-xl text-[10px] uppercase font-bold transition-all ${frequency === f ? 'bg-aura-sage text-aura-bg' : 'glass text-aura-inactive'}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] text-aura-inactive uppercase tracking-widest ml-1">Target Goal</label>
            <select 
              value={targetGoalId}
              onChange={(e) => setTargetGoalId(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-4 text-sm focus:outline-none focus:border-aura-gold/50 appearance-none"
            >
              <option value="" className="bg-aura-bg">General Savings</option>
              {goals.map(g => (
                <option key={g.id} value={g.id} className="bg-aura-bg">{g.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          {editingRule && onDelete && (
            <button 
              onClick={() => onDelete(editingRule.id)}
              className="flex-1 py-4 glass text-aura-rose rounded-2xl font-bold hover:bg-aura-rose/10 transition-colors"
            >
              Delete
            </button>
          )}
          <button 
            onClick={() => {
              if (type === 'recurring' && (!amount || Number(amount) <= 0)) return;
              onSave({ 
                type, 
                amount: type === 'recurring' ? Number(amount) : undefined, 
                frequency: type === 'recurring' ? frequency : 'per_transaction',
                targetGoalId,
                active: editingRule ? editingRule.active : true
              });
            }}
            disabled={type === 'recurring' && (!amount || Number(amount) <= 0)}
            className="flex-[2] py-4 bg-aura-sage text-aura-bg rounded-2xl font-bold shadow-lg shadow-aura-sage/20 disabled:opacity-50"
          >
            {editingRule ? 'Save Changes' : 'Create Rule'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
