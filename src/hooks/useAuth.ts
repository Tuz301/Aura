import { auth, db } from '../firebase';
import { 
  onAuthStateChanged, 
  User as FirebaseUser,
  signOut
} from 'firebase/auth';
import { doc, onSnapshot, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useState, useEffect, useCallback } from 'react';
import { logger } from '../services/logger';
import { handleFirestoreError, OperationType, testFirestoreConnection } from '../utils/firestore';

export const useAuth = () => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
      
      if (firebaseUser) {
        logger.info(`User logged in: ${firebaseUser.uid}`);
        testFirestoreConnection(firebaseUser.uid);
      } else {
        setProfile(null);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    // Listen to profile
    const profileUnsubscribe = onSnapshot(doc(db, 'users', user.uid), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        // Check for soft delete
        if (data.deletedAt) {
          logger.warn(`User ${user.uid} is soft-deleted, logging out.`);
          signOut(auth);
          return;
        }
        setProfile(data);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
    });

    return () => profileUnsubscribe();
  }, [user]);

  const updateProfileField = useCallback(async (field: string, value: any) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    try {
      logger.info(`Updating profile field: ${field}`, { userId: user.uid });
      await updateDoc(doc(db, 'users', user.uid), {
        [field]: value,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }, [user]);

  const softDeleteUser = useCallback(async () => {
    if (!user) return;
    const path = `users/${user.uid}`;
    try {
      logger.warn(`Soft deleting user: ${user.uid}`);
      await updateDoc(doc(db, 'users', user.uid), {
        deletedAt: serverTimestamp()
      });
      await signOut(auth);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }, [user]);

  const toggleSpendingGate = useCallback(async (gate: string, value: boolean) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    try {
      logger.info(`Toggling spending gate: ${gate}`, { userId: user.uid, value });
      await updateDoc(doc(db, 'users', user.uid), {
        [`spendingGates.${gate}`]: value,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }, [user]);

  return { user, profile, loading, updateProfileField, softDeleteUser, toggleSpendingGate };
};
