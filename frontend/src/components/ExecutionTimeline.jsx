import React from 'react';
import { motion } from 'framer-motion';
import useCompilerStore from '../stores/compilerStore';

const PHASES = [
  { id: 0, name: 'Lexer', color: '#00d68f', icon: '🟢' },
  { id: 1, name: 'Parser', color: '#3b82f6', icon: '🔵' },
  { id: 2, name: 'Semantic', color: '#f5a623', icon: '🟡' },
  { id: 3, name: 'ICG', color: '#ef4444', icon: '🔴' },
];

export default function ExecutionTimeline() {
  const { currentPhase, isStepMode, currentStep, lexerResult, parserResult, semanticResult, icgResult } = useCompilerStore();

  if (!isStepMode && !lexerResult) return null;

  const phaseSteps = [
    lexerResult?.steps?.length || 0,
    parserResult?.steps?.length || 0,
    semanticResult?.steps?.length || 0,
    icgResult?.steps?.length || 0,
  ];

  const currentStepInPhase = currentStep + 1;
  const maxStepsInPhase = phaseSteps[currentPhase];
  const progress = maxStepsInPhase > 0 ? (currentStepInPhase / maxStepsInPhase) * 100 : 0;

  return (
    <div className="px-4 py-2.5 border-t border-border-subtle bg-bg-secondary/50">
      <div className="flex items-center gap-3">
        {/* Phase dots with connecting lines */}
        <div className="flex items-center gap-0 flex-1">
          {PHASES.map((phase, i) => (
            <React.Fragment key={phase.id}>
              {/* Phase dot */}
              <div className="flex flex-col items-center gap-1 relative">
                <motion.div
                  className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] border-2"
                  style={{
                    borderColor: phase.color,
                    backgroundColor: currentPhase >= i ? phase.color : 'transparent',
                    color: currentPhase >= i ? '#0a0a0f' : phase.color,
                  }}
                  animate={currentPhase === i ? {
                    boxShadow: [`0 0 0px ${phase.color}50`, `0 0 12px ${phase.color}80`, `0 0 0px ${phase.color}50`],
                  } : {}}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  {currentPhase > i ? '✓' : ''}
                </motion.div>
                <span className="text-[10px] text-text-muted whitespace-nowrap">{phase.name}</span>
              </div>

              {/* Connecting line */}
              {i < 3 && (
                <div className="flex-1 h-0.5 mx-1 rounded-full bg-border-subtle relative overflow-hidden" style={{ marginBottom: '16px' }}>
                  {currentPhase > i && (
                    <motion.div
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: phase.color }}
                      initial={{ width: '0%' }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 0.3 }}
                    />
                  )}
                  {currentPhase === i && (
                    <motion.div
                      className="absolute inset-0 rounded-full"
                      style={{ backgroundColor: phase.color }}
                      initial={{ width: '0%' }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.2 }}
                    />
                  )}
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step counter */}
        {isStepMode && (
          <div className="text-xs text-text-muted font-mono whitespace-nowrap">
            Step {currentStepInPhase}/{maxStepsInPhase}
          </div>
        )}
      </div>
    </div>
  );
}
