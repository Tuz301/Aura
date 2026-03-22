import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Lock, 
  Trash2, 
  ChevronRight, 
  FileText, 
  UserCheck,
  AlertCircle
} from 'lucide-react';

interface PrivacyLegalProps {
  onBack: () => void;
  onDeleteData: () => void;
}

export const PrivacyLegal = ({ onBack, onDeleteData }: PrivacyLegalProps) => {
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  return (
    <div className="p-6 pb-24 space-y-8 min-h-screen bg-aura-bg relative">
      <AnimatePresence>
        {showConfirmDelete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] bg-black/80 backdrop-blur-md flex items-center justify-center p-6"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass p-8 rounded-[32px] w-full max-w-xs text-center space-y-6"
            >
              <div className="w-16 h-16 bg-aura-rose/20 rounded-2xl flex items-center justify-center mx-auto">
                <AlertCircle className="w-8 h-8 text-aura-rose" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold">Are you sure?</h3>
                <p className="text-xs text-aura-inactive leading-relaxed">
                  This will permanently delete your account and all associated data. This action cannot be undone.
                </p>
              </div>
              <div className="space-y-3">
                <button 
                  onClick={onDeleteData}
                  className="w-full py-4 bg-aura-rose text-white rounded-2xl text-sm font-bold shadow-lg shadow-aura-rose/20"
                >
                  Yes, Delete Everything
                </button>
                <button 
                  onClick={() => setShowConfirmDelete(false)}
                  className="w-full py-4 glass text-white rounded-2xl text-sm font-bold"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="flex items-center gap-4">
        <button onClick={onBack} className="w-10 h-10 rounded-full glass flex items-center justify-center">
          <ChevronRight className="w-5 h-5 rotate-180" />
        </button>
        <h1 className="text-2xl font-bold">Privacy & Legal</h1>
      </header>

      <div className="space-y-6">
        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-aura-inactive px-2">Your Data Rights</h3>
          <div className="glass p-6 rounded-3xl space-y-6">
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-aura-sage/20 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6 text-aura-sage" />
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">GDPR & CCPA Compliant</h4>
                <p className="text-xs text-aura-inactive leading-relaxed">
                  Aura is built with privacy-first principles. You own your data, and we only use it to provide you with bio-financial insights.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-aura-purple/20 flex items-center justify-center shrink-0">
                <Lock className="w-6 h-6 text-aura-purple" />
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Bank-Level Encryption</h4>
                <p className="text-xs text-aura-inactive leading-relaxed">
                  All financial and health data is encrypted at rest and in transit using industry-standard AES-256 encryption.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-aura-inactive px-2">Legal Documents</h3>
          <div className="space-y-2">
            <button className="w-full glass p-5 rounded-2xl flex items-center justify-between group hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-4">
                <FileText className="w-5 h-5 text-aura-inactive" />
                <span className="text-sm font-medium">Terms of Service</span>
              </div>
              <ChevronRight className="w-4 h-4 text-aura-inactive group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="w-full glass p-5 rounded-2xl flex items-center justify-between group hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-4">
                <UserCheck className="w-5 h-5 text-aura-inactive" />
                <span className="text-sm font-medium">Privacy Policy</span>
              </div>
              <ChevronRight className="w-4 h-4 text-aura-inactive group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </section>

        <section className="space-y-4 pt-4">
          <h3 className="text-sm font-bold uppercase tracking-widest text-aura-rose px-2">Danger Zone</h3>
          <div className="glass p-6 rounded-3xl space-y-6 border border-aura-rose/20">
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-aura-rose/20 flex items-center justify-center shrink-0">
                <AlertCircle className="w-6 h-6 text-aura-rose" />
              </div>
              <div>
                <h4 className="text-sm font-medium mb-1">Permanent Deletion</h4>
                <p className="text-xs text-aura-inactive leading-relaxed">
                  Deleting your account will permanently remove all your health logs, financial history, and savings goals. This action cannot be undone.
                </p>
              </div>
            </div>

            <button 
              onClick={() => setShowConfirmDelete(true)}
              className="w-full py-4 bg-aura-rose/10 text-aura-rose rounded-2xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-aura-rose/20 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete My Data
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
