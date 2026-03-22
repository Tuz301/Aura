import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  addDoc,
  limit
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { handleFirestoreError, OperationType } from './useAuth';

export interface BiometricLog {
  id: string;
  uid: string;
  hrv: number;
  sleepMinutes: number;
  stressLevel: 'CALM' | 'MODERATE' | 'HIGH';
  date: string; // YYYY-MM-DD
}

export const useBiometrics = () => {
  const [logs, setLogs] = useState<BiometricLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) {
      setLogs([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'biometrics'),
      where('uid', '==', auth.currentUser.uid),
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
  }, [auth.currentUser]);

  const addLog = async (log: Omit<BiometricLog, 'id' | 'uid'>) => {
    if (!auth.currentUser) return;
    
    const path = 'biometrics';
    try {
      await addDoc(collection(db, path), {
        ...log,
        uid: auth.currentUser.uid
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  return { logs, loading, addLog };
};
