import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  doc,
  runTransaction,
  serverTimestamp,
  Timestamp,
  increment
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { handleFirestoreError, OperationType } from './useAuth';
import { metrics } from '../services/metricsService';
import { z } from 'zod';

// Input Validation Schema
export const TransactionSchema = z.object({
  merchant: z.string().min(1, "Merchant name is required").max(100),
  amount: z.number().positive("Amount must be positive"),
  category: z.string().min(1, "Category is required"),
  status: z.enum(['allowed', 'blocked', 'earned']),
});

export interface Transaction {
  id: string;
  uid: string;
  merchant: string;
  amount: number;
  category: string;
  status: 'allowed' | 'blocked' | 'earned';
  timestamp: Timestamp;
}

export const useTransactions = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'transactions'),
      where('uid', '==', auth.currentUser.uid),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Transaction[];
      setTransactions(txs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'transactions');
    });

    return () => unsubscribe();
  }, [auth.currentUser]);

  const addTransaction = async (txInput: Omit<Transaction, 'id' | 'uid' | 'timestamp'>) => {
    if (!auth.currentUser) return;
    
    // 1. Input Validation
    const validatedTx = TransactionSchema.parse(txInput);
    
    const path = 'transactions';
    const userId = auth.currentUser.uid;

    // 2. Idempotency: Generate a deterministic ID based on merchant, amount, and current minute
    // In a real app, this would prevent accidental double-clicks from creating duplicates
    const minute = Math.floor(Date.now() / 60000);
    const txId = `${userId}_${validatedTx.merchant}_${validatedTx.amount}_${minute}`.replace(/\s+/g, '_');

    // 3. Transactions: Atomic multi-step write (updating userStats)
    // 4. Observability: Measuring duration
    await metrics.measure('add_transaction', async () => {
      try {
        await runTransaction(db, async (transaction) => {
          const txRef = doc(db, 'transactions', txId);
          const statsRef = doc(db, 'userStats', userId);
          
          const statsDoc = await transaction.get(statsRef);
          const currentStats = statsDoc.exists() ? statsDoc.data() : { totalSpent: 0, txCount: 0 };

          // Check if transaction already exists (Idempotency)
          const existingTx = await transaction.get(txRef);
          if (existingTx.exists()) {
            console.warn('Transaction already exists, skipping duplicate add.');
            return;
          }

          transaction.set(txRef, {
            ...validatedTx,
            uid: userId,
            timestamp: serverTimestamp()
          });

          transaction.set(statsRef, {
            totalSpent: currentStats.totalSpent + (validatedTx.status === 'earned' ? -validatedTx.amount : validatedTx.amount),
            txCount: currentStats.txCount + 1,
            lastUpdated: serverTimestamp()
          }, { merge: true });

          // 5. Round-up logic: If status is 'allowed', calculate round-up and save it
          if (validatedTx.status === 'allowed') {
            const rounded = Math.ceil(validatedTx.amount);
            const roundUpAmount = rounded - validatedTx.amount;
            
            if (roundUpAmount > 0) {
              // We could add a separate transaction for the round-up
              const roundUpId = `${txId}_roundup`;
              transaction.set(doc(db, 'transactions', roundUpId), {
                uid: userId,
                merchant: `Round-up: ${validatedTx.merchant}`,
                amount: roundUpAmount,
                category: 'Savings',
                status: 'earned',
                timestamp: serverTimestamp()
              });
              
              // Also update user profile's savedTotal
              const userRef = doc(db, 'users', userId);
              transaction.update(userRef, {
                savedTotal: increment(roundUpAmount)
              });
            }
          }
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    }, { userId });
  };

  return { transactions, loading, addTransaction };
};
