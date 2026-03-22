import React from 'react';

export type Tab = 'dashboard' | 'shield' | 'savings' | 'insights' | 'profile' | 'activity';

export interface Transaction {
  id: string;
  merchant: string;
  amount: number;
  category: string;
  date: string;
  status: 'allowed' | 'blocked' | 'earned';
  icon: React.ReactNode;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  onboarded: boolean;
  hrvAvg: number;
  sleepAvg: number;
  savedTotal: number;
  currency: string;
  bioScore: number;
  lastSync: string | null;
  safeMode: boolean;
  spendingGates: { [key: string]: boolean };
}

export interface BiometricLog {
  id: string;
  hrv: number;
  sleepMinutes: number;
  stressLevel: 'CALM' | 'MODERATE' | 'HIGH';
  date: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  category: string;
  deadline?: string;
}

export interface SavingsRule {
  id: string;
  type: 'roundup' | 'recurring';
  amount?: number;
  frequency: 'daily' | 'weekly' | 'monthly' | 'per_transaction';
  targetGoalId: string;
  active: boolean;
}
