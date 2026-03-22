import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  ShieldCheck, 
  Wallet, 
  BarChart3 
} from 'lucide-react';

type Tab = 'dashboard' | 'shield' | 'savings' | 'insights' | 'profile' | 'activity';

export const TabBar = ({ activeTab, setActiveTab }: { activeTab: Tab, setActiveTab: (t: Tab) => void }) => {
  const tabs = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Home' },
    { id: 'shield', icon: ShieldCheck, label: 'Shield' },
    { id: 'savings', icon: Wallet, label: 'Savings' },
    { id: 'insights', icon: BarChart3, label: 'Insights' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 h-20 glass border-t border-white/5 flex items-center justify-around px-4 pb-4 z-50">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as Tab)}
            className="flex flex-col items-center justify-center relative group"
          >
            <Icon className={`w-6 h-6 transition-colors duration-300 ${isActive ? 'text-aura-sage' : 'text-aura-inactive'}`} />
            <span className={`text-[10px] mt-1 transition-colors duration-300 ${isActive ? 'text-aura-sage' : 'text-aura-inactive'}`}>
              {tab.label}
            </span>
            {isActive && (
              <motion.div 
                layoutId="tab-indicator"
                className="absolute -top-2 w-1 h-1 bg-aura-sage rounded-full"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
