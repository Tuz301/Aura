import { auth, db } from '../firebase';
import { 
  onAuthStateChanged, 
  User as FirebaseUser,
  signOut
} from 'firebase/auth';
import { doc, onSnapshot, getDocFromServer, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { logger } from '../services/logger';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  logger.error(`Firestore Error: ${operationType} on ${path}`, errInfo);
  throw new Error(JSON.stringify(errInfo));
}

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
        // Test connection
        const testConnection = async () => {
          try {
            await getDocFromServer(doc(db, 'users', firebaseUser.uid));
          } catch (error) {
            if(error instanceof Error && error.message.includes('the client is offline')) {
              logger.error("Please check your Firebase configuration.");
            }
          }
        };
        testConnection();

        // Listen to profile
        const profileUnsubscribe = onSnapshot(doc(db, 'users', firebaseUser.uid), (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data();
            // Check for soft delete
            if (data.deletedAt) {
              logger.warn(`User ${firebaseUser.uid} is soft-deleted, logging out.`);
              signOut(auth);
              return;
            }
            setProfile(data);
          }
        }, (error) => {
          handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
        });
        return () => profileUnsubscribe();
      } else {
        setProfile(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const updateProfileField = async (field: string, value: any) => {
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
  };

  const softDeleteUser = async () => {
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
  };

  const toggleSpendingGate = async (gate: string, value: boolean) => {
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
  };

  return { user, profile, loading, updateProfileField, softDeleteUser, toggleSpendingGate };
};
