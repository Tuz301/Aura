import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  Wallet, 
  ShieldCheck, 
  TrendingUp, 
  ChevronRight, 
  Heart,
  Zap,
  Target,
  Bell
} from 'lucide-react';
import { externalIntegrations } from '../services/externalIntegrations';
import { notificationService } from '../services/notificationService';
import { logger } from '../services/logger';

interface OnboardingFlowProps {
  onComplete: (data: any) => void;
}

const steps = [
  {
    id: 'welcome',
    title: 'Welcome to Aura',
    description: 'The first bio-financial co-pilot that protects your wealth by monitoring your health.',
    icon: ShieldCheck,
    color: 'bg-aura-sage/20 text-aura-sage'
  },
  {
    id: 'health',
    title: 'Connect Biometrics',
    description: 'Aura uses your HRV and sleep data to detect stress levels that lead to impulsive spending.',
    icon: Activity,
    color: 'bg-aura-rose/20 text-aura-rose'
  },
  {
    id: 'finance',
    title: 'Secure Your Wealth',
    description: 'Connect your bank to activate spending gates that protect your savings during high-stress periods.',
    icon: Wallet,
    color: 'bg-aura-gold/20 text-aura-gold'
  },
  {
    id: 'notifications',
    title: 'Stay Alert',
    description: 'Aura will send you real-time alerts when your stress levels rise, helping you avoid impulsive spending.',
    icon: Bell,
    color: 'bg-aura-sage/20 text-aura-sage'
  },
  {
    id: 'goal',
    title: 'Set Your First Goal',
    description: 'What are we protecting? Define your primary savings target to get started.',
    icon: Target,
    color: 'bg-aura-purple/20 text-aura-purple'
  }
];

export const OnboardingFlow = ({ onComplete }: OnboardingFlowProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete({
        onboarded: true,
        initialGoal: {
          name: goalName || 'Emergency Fund',
          targetAmount: Number(targetAmount) || 1000,
          currentAmount: 0,
          category: 'Emergency'
        }
      });
    }
  };

  const handleConnectHealth = async () => {
    setIsConnecting(true);
    try {
      await externalIntegrations.connectHealth();
      handleNext();
    } catch (err) {
      logger.error('Health connection failed', err);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleConnectBank = async () => {
    setIsConnecting(true);
    try {
      await externalIntegrations.connectBank();
      handleNext();
    } catch (err) {
      logger.error('Bank connection failed', err);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleRequestNotifications = async () => {
    setIsConnecting(true);
    try {
      await notificationService.requestPermission();
      handleNext();
    } catch (err) {
      logger.error('Notification permission failed', err);
    } finally {
      setIsConnecting(false);
    }
  };

  const step = steps[currentStep];
  const Icon = step.icon;

  return (
    <div className="fixed inset-0 z-[200] bg-aura-bg flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-12">
        {/* Progress Dots */}
        <div className="flex justify-center gap-2">
          {steps.map((_, i) => (
            <div 
              key={i} 
              className={`h-1 rounded-full transition-all duration-500 ${i === currentStep ? 'w-8 bg-aura-sage' : 'w-2 bg-white/10'}`} 
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div 
            key={currentStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8 text-center"
          >
            <div className={`w-20 h-20 rounded-[30px] ${step.color} flex items-center justify-center mx-auto shadow-xl`}>
              <Icon className="w-10 h-10" />
            </div>

            <div className="space-y-4">
              <h2 className="text-3xl font-bold tracking-tight">{step.title}</h2>
              <p className="text-aura-inactive text-sm leading-relaxed px-4">
                {step.description}
              </p>
            </div>

            {step.id === 'goal' && (
              <div className="space-y-4 px-4 text-left">
                <div className="space-y-2">
                  <label className="text-[10px] text-aura-inactive uppercase tracking-widest ml-1">Goal Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g., Emergency Fund"
                    value={goalName}
                    onChange={(e) => setGoalName(e.target.value)}
                    className="w-full glass py-4 px-6 rounded-2xl text-sm focus:outline-none focus:ring-1 focus:ring-aura-purple/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] text-aura-inactive uppercase tracking-widest ml-1">Target Amount</label>
                  <input 
                    type="number" 
                    placeholder="1000"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full glass py-4 px-6 rounded-2xl text-sm font-mono focus:outline-none focus:ring-1 focus:ring-aura-purple/50"
                  />
                </div>
              </div>
            )}

            {step.id === 'health' && (
              <div className="flex flex-col gap-3 px-4">
                <button 
                  disabled={isConnecting}
                  onClick={handleConnectHealth}
                  className="glass py-4 rounded-2xl flex items-center justify-center gap-3 text-sm font-medium hover:bg-white/5 transition-colors disabled:opacity-50"
                >
                  <Heart className="w-5 h-5 text-aura-rose" />
                  {isConnecting ? 'Connecting...' : 'Connect Apple Health'}
                </button>
                <button 
                  disabled={isConnecting}
                  onClick={handleConnectHealth}
                  className="glass py-4 rounded-2xl flex items-center justify-center gap-3 text-sm font-medium hover:bg-white/5 transition-colors disabled:opacity-50"
                >
                  <Zap className="w-5 h-5 text-aura-gold" />
                  {isConnecting ? 'Connecting...' : 'Connect Google Fit'}
                </button>
              </div>
            )}

            {step.id === 'finance' && (
              <div className="px-4">
                <button 
                  disabled={isConnecting}
                  onClick={handleConnectBank}
                  className="w-full bg-white text-aura-bg py-4 rounded-2xl flex items-center justify-center gap-3 text-sm font-bold hover:bg-white/90 transition-colors disabled:opacity-50"
                >
                  <TrendingUp className="w-5 h-5" />
                  {isConnecting ? 'Connecting via Plaid...' : 'Connect Bank via Plaid'}
                </button>
                <p className="text-[10px] text-aura-inactive mt-4 italic">
                  Aura uses bank-level encryption to keep your data safe.
                </p>
              </div>
            )}

            {step.id === 'notifications' && (
              <div className="px-4">
                <button 
                  disabled={isConnecting}
                  onClick={handleRequestNotifications}
                  className="w-full bg-aura-sage text-aura-bg py-4 rounded-2xl flex items-center justify-center gap-3 text-sm font-bold hover:bg-aura-sage/90 transition-colors disabled:opacity-50"
                >
                  <Bell className="w-5 h-5" />
                  {isConnecting ? 'Requesting...' : 'Enable Notifications'}
                </button>
                <p className="text-[10px] text-aura-inactive mt-4 italic">
                  We'll only notify you about critical stress alerts and savings progress.
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="pt-8">
          <button 
            onClick={() => {
              if (step.id === 'goal' && (!goalName || !targetAmount || Number(targetAmount) <= 0)) return;
              handleNext();
            }}
            disabled={step.id === 'goal' && (!goalName || !targetAmount || Number(targetAmount) <= 0)}
            className="w-full py-5 bg-aura-sage text-aura-bg rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-aura-sage/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {currentStep === steps.length - 1 ? 'Start Protecting' : 'Continue'}
            <ChevronRight className="w-5 h-5" />
          </button>
          
          {currentStep < steps.length - 1 && (
            <button 
              onClick={() => setCurrentStep(steps.length - 1)}
              className="w-full py-4 text-aura-inactive text-xs font-medium mt-2 hover:text-white transition-colors"
            >
              Skip for now
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
