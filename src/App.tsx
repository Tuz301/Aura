import React, { useState, useEffect, lazy, Suspense, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { logger } from './services/logger';
import { externalIntegrations } from './services/externalIntegrations';
import { notificationService } from './services/notificationService';
import { useAuth } from './hooks/useAuth';
import { useTransactions } from './hooks/useTransactions';
import { useBiometrics } from './hooks/useBiometrics';
import { useSavings } from './hooks/useSavings';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Tab } from './types';

// Lazy load components for performance
const Dashboard = lazy(() => import('./components/Dashboard').then(m => ({ default: m.Dashboard })));
const Shield = lazy(() => import('./components/Shield').then(m => ({ default: m.Shield })));
const Savings = lazy(() => import('./components/Savings').then(m => ({ default: m.Savings })));
const Insights = lazy(() => import('./components/Insights').then(m => ({ default: m.Insights })));
const ProfileScreen = lazy(() => import('./components/Profile').then(m => ({ default: m.ProfileScreen })));
const ActivityScreen = lazy(() => import('./components/Activity').then(m => ({ default: m.ActivityScreen })));
const AuthScreen = lazy(() => import('./components/AuthScreen').then(m => ({ default: m.AuthScreen })));
const OnboardingFlow = lazy(() => import('./components/OnboardingFlow').then(m => ({ default: m.OnboardingFlow })));
const PrivacyLegal = lazy(() => import('./components/PrivacyLegal').then(m => ({ default: m.PrivacyLegal })));
const TabBar = lazy(() => import('./components/TabBar').then(m => ({ default: m.TabBar })));
const SystemStatus = lazy(() => import('./components/Dashboard').then(m => ({ default: m.SystemStatus })));
const LogBiometricsModal = lazy(() => import('./components/Modals').then(m => ({ default: m.LogBiometricsModal })));
const AddTransactionModal = lazy(() => import('./components/Modals').then(m => ({ default: m.AddTransactionModal })));
const AddGoalModal = lazy(() => import('./components/Modals').then(m => ({ default: m.AddGoalModal })));
const AddRuleModal = lazy(() => import('./components/Modals').then(m => ({ default: m.AddRuleModal })));

const LoadingScreen = () => (
  <div className="min-h-screen bg-aura-bg flex items-center justify-center">
    <div className="w-12 h-12 border-4 border-aura-sage border-t-transparent rounded-full animate-spin" />
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [showLogBiometrics, setShowLogBiometrics] = useState(false);
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showAddRule, setShowAddRule] = useState(false);
  const [editingRule, setEditingRule] = useState<any>(null);
  const [showSystemStatus, setShowSystemStatus] = useState(false);
  const [showPrivacyLegal, setShowPrivacyLegal] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const { user, profile, loading, updateProfileField, toggleSpendingGate, softDeleteUser } = useAuth();
  const { transactions, addTransaction } = useTransactions();
  const { logs, addLog } = useBiometrics();
  const { goals, rules, addGoal, toggleRule, addRule, updateRule, deleteRule } = useSavings();

  const handleSync = useCallback(async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    
    try {
      logger.info('Starting full system sync...');
      
      // 1. Fetch Health Data
      const healthData = await externalIntegrations.fetchHealthData();
      if (healthData) {
        await updateProfileField('hrvAvg', healthData.hrv);
        await updateProfileField('sleepAvg', healthData.sleepMinutes);
        await addLog({
          hrv: healthData.hrv,
          sleepMinutes: healthData.sleepMinutes,
          stressLevel: healthData.hrv < 50 ? 'HIGH' : healthData.hrv < 70 ? 'MODERATE' : 'CALM',
          date: new Date().toISOString().split('T')[0]
        });
      }

      // 2. Fetch Bank Transactions
      const newTxs = await externalIntegrations.fetchTransactions();
      for (const tx of newTxs) {
        const isHighStress = (profile?.hrvAvg || 65) < 50;
        const shouldBlock = isHighStress && profile?.safeMode && ['Shopping', 'Entertainment', 'Food & Drink'].includes(tx.category);
        
        const txToSave = {
          ...tx,
          status: (shouldBlock ? 'blocked' : 'allowed') as 'blocked' | 'allowed'
        };

        await addTransaction(txToSave, rules);
        
        if (shouldBlock) {
          notificationService.sendNotification(
            'Transaction Blocked',
            `Aura blocked a ${tx.amount} purchase at ${tx.merchant} due to high stress.`,
            { txId: tx.id }
          );
        }
      }

      const now = new Date();
      await updateProfileField('lastSync', now.toISOString());
      logger.info('Sync completed successfully');
    } catch (err) {
      logger.error('Sync failed', err);
    } finally {
      setIsSyncing(false);
    }
  }, [isSyncing, profile?.hrvAvg, profile?.safeMode, rules, addLog, addTransaction, updateProfileField]);

  useEffect(() => {
    if (profile && !loading) {
      if (!profile.lastSync) {
        handleSync();
      } else {
        const lastSyncDate = new Date(profile.lastSync);
        const now = new Date();
        const diffHours = (now.getTime() - lastSyncDate.getTime()) / (1000 * 60 * 60);
        if (diffHours >= 24) {
          handleSync();
        }
      }
    }
  }, [profile, loading, handleSync]);

  const handleNavigate = useCallback((tab: Tab) => {
    setActiveTab(tab);
    window.scrollTo(0, 0);
  }, []);

  const handleSaveBiometrics = useCallback(async (data: any) => {
    try {
      await addLog(data);
      const newHrvAvg = Math.round(((profile?.hrvAvg || 65) + data.hrv) / 2);
      const newSleepAvg = Math.round(((profile?.sleepAvg || 440) + data.sleepMinutes) / 2);
      await updateProfileField('hrvAvg', newHrvAvg);
      await updateProfileField('sleepAvg', newSleepAvg);
      setShowLogBiometrics(false);
    } catch (err) {
      logger.error('Failed to save biometrics', err);
    }
  }, [profile?.hrvAvg, profile?.sleepAvg, addLog, updateProfileField]);

  const handleSaveTransaction = useCallback(async (data: any) => {
    try {
      await addTransaction(data, rules);
      setShowAddTransaction(false);
    } catch (err) {
      logger.error('Failed to save transaction', err);
    }
  }, [rules, addTransaction]);

  const handleOnboardingComplete = useCallback(async (data: any) => {
    try {
      logger.info('Onboarding complete', data);
      await updateProfileField('onboarded', true);
      if (data.initialGoal) {
        await addGoal(data.initialGoal);
      }
      setActiveTab('dashboard');
    } catch (err) {
      logger.error('Failed to complete onboarding', err);
    }
  }, [addGoal, updateProfileField]);

  const handleDeleteData = useCallback(async () => {
    try {
      await softDeleteUser();
    } catch (err) {
      logger.error('Failed to delete user data', err);
    }
  }, [softDeleteUser]);

  if (loading) return <LoadingScreen />;

  if (!user) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<LoadingScreen />}>
          <AuthScreen />
        </Suspense>
      </ErrorBoundary>
    );
  }

  if (profile && !profile.onboarded) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<LoadingScreen />}>
          <OnboardingFlow onComplete={handleOnboardingComplete} />
        </Suspense>
      </ErrorBoundary>
    );
  }

  const renderScreen = () => {
    if (showPrivacyLegal) {
      return <PrivacyLegal onBack={() => setShowPrivacyLegal(false)} onDeleteData={handleDeleteData} />;
    }

    switch (activeTab) {
      case 'dashboard': return (
        <Dashboard 
          onNavigate={handleNavigate} 
          profile={profile} 
          transactions={transactions} 
          onLogBiometrics={() => setShowLogBiometrics(true)} 
          isSyncing={isSyncing}
          onSync={handleSync}
          onOpenSystemStatus={() => setShowSystemStatus(true)}
        />
      );
      case 'shield': return <Shield profile={profile} onToggleSafeMode={(v) => updateProfileField('safeMode', v)} onToggleGate={toggleSpendingGate} />;
      case 'savings': return (
        <Savings 
          profile={profile} 
          goals={goals} 
          rules={rules} 
          onAddGoal={() => setShowAddGoal(true)} 
          onAddRule={() => { setEditingRule(null); setShowAddRule(true); }}
          onEditRule={(rule) => { setEditingRule(rule); setShowAddRule(true); }}
          onToggleRule={toggleRule}
        />
      );
      case 'insights': return <Insights profile={profile} transactions={transactions} logs={logs} />;
      case 'activity': return <ActivityScreen onBack={() => handleNavigate('dashboard')} transactions={transactions} onAddTransaction={() => setShowAddTransaction(true)} profile={profile} />;
      case 'profile': return (
        <ProfileScreen 
          onBack={() => handleNavigate('dashboard')} 
          profile={profile} 
          onOpenPrivacy={() => setShowPrivacyLegal(true)} 
          integrationStatus={externalIntegrations.getStatus()}
          onRefreshStatus={() => setActiveTab('profile')}
          onUpdateProfile={updateProfileField}
        />
      );
      default: return <Dashboard onNavigate={handleNavigate} profile={profile} transactions={transactions} onLogBiometrics={() => setShowLogBiometrics(true)} isSyncing={isSyncing} onSync={handleSync} onOpenSystemStatus={() => setShowSystemStatus(true)} />;
    }
  };

  return (
    <ErrorBoundary>
      <div className="max-w-md mx-auto min-h-screen relative bg-aura-bg selection:bg-aura-sage/30">
        <Suspense fallback={<LoadingScreen />}>
          <AnimatePresence mode="wait">
            <motion.div
              key={showPrivacyLegal ? 'privacy' : activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              {renderScreen()}
            </motion.div>
          </AnimatePresence>

          {!['activity', 'profile'].includes(activeTab) && !showPrivacyLegal && (
            <TabBar activeTab={activeTab} setActiveTab={handleNavigate} />
          )}

          <AnimatePresence>
            {showLogBiometrics && <LogBiometricsModal onClose={() => setShowLogBiometrics(false)} onSave={handleSaveBiometrics} />}
            {showAddTransaction && <AddTransactionModal onClose={() => setShowAddTransaction(false)} onSave={handleSaveTransaction} />}
            {showAddGoal && <AddGoalModal profile={profile} onClose={() => setShowAddGoal(false)} onSave={async (data) => { await addGoal(data); setShowAddGoal(false); }} />}
            {showAddRule && (
              <AddRuleModal 
                onClose={() => { setShowAddRule(false); setEditingRule(null); }}
                onSave={async (data) => {
                  if (editingRule) await updateRule(editingRule.id, data);
                  else await addRule(data);
                  setShowAddRule(false);
                  setEditingRule(null);
                }}
                onDelete={async (id) => { await deleteRule(id); setShowAddRule(false); setEditingRule(null); }}
                editingRule={editingRule}
                goals={goals}
                profile={profile}
              />
            )}
            {showSystemStatus && <SystemStatus onClose={() => setShowSystemStatus(false)} />}
          </AnimatePresence>
        </Suspense>
      </div>
    </ErrorBoundary>
  );
}
