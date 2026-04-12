import { useState, useEffect, useCallback } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  addDoc,
  limit
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from './useAuth';
import { handleFirestoreError, OperationType } from '../utils/firestore';

export interface BiometricLog {
  id: string;
  uid: string;
  hrv: number;
  sleepMinutes: number;
  stressLevel: 'CALM' | 'MODERATE' | 'HIGH';
  date: string; // YYYY-MM-DD
}

export const useBiometrics = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<BiometricLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setTimeout(() => {
        setLogs([]);
        setLoading(false);
      }, 0);
      return;
    }

    const q = query(
      collection(db, 'biometrics'),
      where('uid', '==', user.uid),
      orderBy('date', 'desc'),
      limit(30)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const biometricLogs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as BiometricLog[];
      setLogs(biometricLogs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'biometrics');
    });

    return () => unsubscribe();
  }, [user]);

  const addLog = useCallback(async (log: Omit<BiometricLog, 'id' | 'uid'>) => {
    if (!user) return;
    
    const path = 'biometrics';
    try {
      await addDoc(collection(db, path), {
        ...log,
        uid: user.uid
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }, [user]);

  return { logs, loading, addLog };
};
