import React from 'react';
import { motion } from 'framer-motion';
import useCompilerStore from '../stores/compilerStore';

const TABS = [
  { id: 'tokens', label: 'Tokens', phase: 0, color: 'var(--accent-green)', icon: '🟢' },
  { id: 'parseTree', label: 'Parse Tree', phase: 1, color: 'var(--accent-blue)', icon: '🔵' },
  { id: 'semantic', label: 'Semantic', phase: 2, color: 'var(--accent-yellow)', icon: '🟡' },
  { id: 'irCode', label: 'IR Code', phase: 3, color: 'var(--accent-red)', icon: '🔴' },
];

export default function PhaseTabs() {
  const { activeTab, setActiveTab, currentPhase, isStepMode } = useCompilerStore();

  return (
    <div className="flex items-center gap-1 px-2 py-1.5 bg-bg-secondary/50 border-b border-border-subtle">
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        const isReached = !isStepMode || currentPhase >= tab.phase;

        return (
          <button
            key={tab.id}
            onClick={() => isReached && setActiveTab(tab.id)}
            className={`tab-btn relative flex items-center gap-2 ${
              isActive ? 'active' : ''
            } ${!isReached ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`}
            disabled={!isReached}
          >
            <span className="text-xs">{tab.icon}</span>
            <span>{tab.label}</span>

            {isActive && (
              <motion.div
                layoutId="activeTab"
                className="absolute inset-0 rounded-lg"
                style={{
                  background: `${tab.color}15`,
                  border: `1px solid ${tab.color}40`,
                }}
                transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
              />
            )}

            {isStepMode && currentPhase === tab.phase && (
              <motion.div
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: tab.color }}
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
