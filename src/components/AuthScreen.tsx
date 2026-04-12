import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { handleFirestoreError, OperationType } from '../utils/firestore';
import { Mail, Lock, User, ArrowRight, Chrome } from 'lucide-react';

export const AuthScreen = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        await updateProfile(user, { displayName });

        // Create user document in Firestore
        const userPath = `users/${user.uid}`;
        try {
          await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            displayName,
            email,
            bioScore: 84, // Default starting score
            hrvAvg: 65,
            sleepAvg: 440, // 7h 20m in minutes
            savedTotal: 0,
            safeMode: true,
            spendingGates: {
              'Food Delivery': true,
              'Shopping': true,
              'Groceries': false,
              'Gas': false
            },
            currency: 'USD',
            region: 'US',
            createdAt: serverTimestamp()
          });
        } catch (err: any) {
          handleFirestoreError(err, OperationType.WRITE, userPath);
        }
      }
    } catch (err: any) {
      console.error("Auth Error Details:", {
        code: err.code,
        message: err.message,
        customData: err.customData,
        email: email
      });
      
      // Provide more user-friendly messages for common errors
      let userMessage = err.message;
      if (err.code === 'auth/invalid-credential') {
        userMessage = isLogin 
          ? "Invalid email or password. Please check your credentials and try again."
          : "There was an issue creating your account. This can happen if the authentication provider is not correctly configured in the Firebase Console.";
      } else if (err.code === 'auth/operation-not-allowed') {
        userMessage = "This sign-in method is not enabled. Please enable Email/Password in the Firebase Console.";
      } else if (err.code === 'auth/popup-blocked') {
        userMessage = "The sign-in popup was blocked by your browser. Please allow popups for this site.";
      }
      
      setError(userMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Check if user document exists, if not create it
      const userPath = `users/${user.uid}`;
      try {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          bioScore: 84,
          hrvAvg: 65,
          sleepAvg: 440,
          savedTotal: 0,
          safeMode: true,
          spendingGates: {
            'Food Delivery': true,
            'Shopping': true,
            'Groceries': false,
            'Gas': false
          },
          currency: 'USD',
          region: 'US',
          createdAt: serverTimestamp()
        }, { merge: true });
      } catch (err: any) {
        handleFirestoreError(err, OperationType.WRITE, userPath);
      }

    } catch (err: any) {
      console.error("Google Auth Error Details:", {
        code: err.code,
        message: err.message,
        domain: window.location.hostname
      });
      
      let userMessage = err.message;
      if (err.code === 'auth/invalid-credential') {
        userMessage = "Google Sign-In failed. Please ensure that 'Google' is enabled as a provider and that this domain is added to 'Authorized Domains' in the Firebase Console.";
      } else if (err.code === 'auth/unauthorized-domain') {
        userMessage = `This domain (${window.location.hostname}) is not authorized for Firebase Authentication. Please add it to 'Authorized Domains' in the Firebase Console.`;
      }
      
      setError(userMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-aura-bg">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-8"
      >
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-aura-sage to-aura-purple rounded-2xl mx-auto mb-6 flex items-center justify-center shadow-lg shadow-aura-sage/20">
            <div className="w-8 h-8 border-2 border-white rounded-full flex items-center justify-center">
              <div className="w-2 h-2 bg-white rounded-full" />
            </div>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Aura</h1>
          <p className="text-aura-inactive text-sm mt-2">Bio-Financial Co-Pilot</p>
        </div>

        <div className="glass p-8 rounded-3xl border border-white/5">
          <h2 className="text-xl font-semibold mb-6">
            {isLogin ? 'Welcome back' : 'Create account'}
          </h2>

          <form onSubmit={handleAuth} className="space-y-4">
            {!isLogin && (
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-aura-inactive" />
                <input
                  type="text"
                  placeholder="Full Name"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full glass py-3 pl-12 pr-4 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-aura-sage/50"
                />
              </div>
            )}
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-aura-inactive" />
              <input
                type="email"
                placeholder="Email Address"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full glass py-3 pl-12 pr-4 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-aura-sage/50"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-aura-inactive" />
              <input
                type="password"
                placeholder="Password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full glass py-3 pl-12 pr-4 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-aura-sage/50"
              />
            </div>

            {error && (
              <p className="text-aura-rose text-xs px-2">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-aura-sage text-aura-bg font-bold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
              {!loading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/5"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-aura-bg px-2 text-aura-inactive">Or continue with</span>
            </div>
          </div>

          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-4 rounded-xl glass border border-white/5 text-sm font-medium flex items-center justify-center gap-3 hover:bg-white/5 transition-colors disabled:opacity-50"
          >
            <Chrome className="w-4 h-4" />
            Google
          </button>
        </div>

        <p className="text-center text-sm text-aura-inactive">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-aura-sage font-medium hover:underline"
          >
            {isLogin ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </motion.div>
    </div>
  );
};
