import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  increment,
  runTransaction
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { handleFirestoreError, OperationType } from './useAuth';
import { logger } from '../services/logger';

export interface SavingsGoal {
  id: string;
  uid: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  category: 'Emergency' | 'Travel' | 'Education' | 'Investment' | 'Other';
  deadline?: string;
  createdAt: any;
}

export interface AutoSaveRule {
  id: string;
  uid: string;
  type: 'roundup' | 'recurring';
  amount?: number;
  frequency?: 'daily' | 'weekly' | 'monthly' | 'per_transaction';
  active: boolean;
  targetGoalId?: string;
}

export const useSavings = () => {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [rules, setRules] = useState<AutoSaveRule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) {
      setGoals([]);
      setRules([]);
      setLoading(false);
      return;
    }

    const uid = auth.currentUser.uid;

    const goalsQuery = query(collection(db, 'savingsGoals'), where('uid', '==', uid));
    const rulesQuery = query(collection(db, 'autoSaveRules'), where('uid', '==', uid));

    const unsubGoals = onSnapshot(goalsQuery, (snapshot) => {
      setGoals(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as SavingsGoal)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'savingsGoals'));

    const unsubRules = onSnapshot(rulesQuery, (snapshot) => {
      setRules(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as AutoSaveRule)));
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'autoSaveRules'));

    return () => {
      unsubGoals();
      unsubRules();
    };
  }, [auth.currentUser]);

  const addGoal = async (goal: Omit<SavingsGoal, 'id' | 'uid' | 'createdAt'>) => {
    if (!auth.currentUser) return;
    try {
      await addDoc(collection(db, 'savingsGoals'), {
        ...goal,
        uid: auth.currentUser.uid,
        createdAt: serverTimestamp()
      });
      logger.info(`Added savings goal: ${goal.name}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'savingsGoals');
    }
  };

  const updateGoalProgress = async (goalId: string, amount: number) => {
    try {
      await updateDoc(doc(db, 'savingsGoals', goalId), {
        currentAmount: increment(amount)
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `savingsGoals/${goalId}`);
    }
  };

  const addRule = async (rule: Omit<AutoSaveRule, 'id' | 'uid'>) => {
    if (!auth.currentUser) return;
    try {
      await addDoc(collection(db, 'autoSaveRules'), {
        ...rule,
        uid: auth.currentUser.uid
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'autoSaveRules');
    }
  };

  const toggleRule = async (ruleId: string, active: boolean) => {
    try {
      await updateDoc(doc(db, 'autoSaveRules', ruleId), { active });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `autoSaveRules/${ruleId}`);
    }
  };

  const updateRule = async (ruleId: string, rule: Partial<AutoSaveRule>) => {
    try {
      await updateDoc(doc(db, 'autoSaveRules', ruleId), rule);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `autoSaveRules/${ruleId}`);
    }
  };

  const deleteRule = async (ruleId: string) => {
    try {
      await deleteDoc(doc(db, 'autoSaveRules', ruleId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `autoSaveRules/${ruleId}`);
    }
  };

  return { goals, rules, loading, addGoal, updateGoalProgress, toggleRule, addRule, updateRule, deleteRule };
};
