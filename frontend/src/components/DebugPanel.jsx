import React from 'react';
import { motion } from 'framer-motion';
import useCompilerStore from '../stores/compilerStore';

export default function DebugPanel() {
  const { debugMode, parserResult, lexerResult, currentPhase, isStepMode, currentStep } = useCompilerStore();

  if (!debugMode) return null;

  const lexerSteps = lexerResult?.steps || [];
  const parserSteps = parserResult?.steps || [];

  const currentPhaseSteps = [lexerSteps, parserSteps][currentPhase] || [];
  const visibleSteps = isStepMode
    ? currentPhaseSteps.slice(0, currentStep + 1)
    : currentPhaseSteps;

  // Only show for lexer and parser (semantic already has trace in its view)
  if (currentPhase > 1) return null;

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      className="border-t border-border-subtle overflow-hidden"
    >
      <div className="px-4 py-2 bg-accent-purple/5">
        <h4 className="text-xs font-semibold text-accent-purple uppercase tracking-wider flex items-center gap-2">
          🐛 Debug: {currentPhase === 0 ? 'Lexer' : 'Parser'} Stack Trace
        </h4>
      </div>
      <div className="max-h-48 overflow-auto px-4 py-2 bg-bg-primary/50">
        <div className="space-y-0.5">
          {visibleSteps.slice(-20).map((step, i) => (
            <div
              key={i}
              className={`flex items-center gap-3 px-2 py-1 rounded text-xs font-mono ${
                step.action === 'error' ? 'bg-red-500/10 text-red-400' :
                step.action === 'match' || step.action === 'shift' ? 'bg-green-500/5 text-green-400' :
                step.action === 'reduce' ? 'bg-yellow-500/5 text-yellow-400' :
                step.action === 'enter' ? 'bg-blue-500/5 text-blue-400' :
                step.action === 'exit' ? 'bg-purple-500/5 text-purple-400' :
                'text-text-muted'
              }`}
            >
              <span className="text-text-muted w-6 text-right">{step.step}</span>
              <span className={`uppercase text-[9px] w-12 ${
                step.action === 'error' ? 'text-red-400' :
                step.action === 'match' ? 'text-green-400' : 'text-text-muted'
              }`}>
                {step.action}
              </span>
              {step.tokenType && (
                <span className="text-accent-cyan">[{step.tokenType}]</span>
              )}
              {step.description && (
                <span className="text-text-secondary">{step.description}</span>
              )}
              {step.value !== undefined && (
                <span className="text-accent-yellow">"{step.value}"</span>
              )}
              {step.nodeType && (
                <span className="text-accent-purple ml-auto">&lt;{step.nodeType}&gt;</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
