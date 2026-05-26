import React from 'react';
import { motion } from 'framer-motion';
import useCompilerStore from '../stores/compilerStore';

export default function TokensView() {
  const { lexerResult, isStepMode, currentPhase, currentStep } = useCompilerStore();

  if (!lexerResult) {
    return (
      <div className="flex items-center justify-center h-full text-text-muted">
        <div className="text-center">
          <div className="text-4xl mb-3">🔤</div>
          <p className="text-sm">Compile code to see tokens</p>
        </div>
      </div>
    );
  }

  const tokens = lexerResult.tokens || [];
  const steps = lexerResult.steps || [];
  const visibleCount = isStepMode && currentPhase === 0
    ? Math.min(currentStep + 1, tokens.length)
    : tokens.length;

  return (
    <div className="h-full flex flex-col">
      {/* Stats bar */}
      <div className="flex items-center gap-4 px-4 py-2 border-b border-border-subtle text-xs text-text-secondary">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-accent-green"></span>
          {tokens.length - 1} tokens
        </span>
        <span>{steps.length} steps</span>
        {lexerResult.errors?.length > 0 && (
          <span className="text-accent-red">{lexerResult.errors.length} errors</span>
        )}
      </div>

      {/* Token table */}
      <div className="flex-1 overflow-auto p-3">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10">
            <tr className="text-left text-text-muted text-xs uppercase tracking-wider">
              <th className="pb-2 pr-3 bg-bg-card">#</th>
              <th className="pb-2 pr-3 bg-bg-card">Type</th>
              <th className="pb-2 pr-3 bg-bg-card">Value</th>
              <th className="pb-2 pr-3 bg-bg-card">Line</th>
              <th className="pb-2 bg-bg-card">Col</th>
            </tr>
          </thead>
          <tbody>
            {tokens.slice(0, visibleCount).map((token, i) => (
              <motion.tr
                key={i}
                initial={isStepMode ? { opacity: 0, x: -10 } : false}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className="border-b border-border-subtle/30 hover:bg-white/[0.02] transition-colors"
              >
                <td className="py-1.5 pr-3 text-text-muted font-mono text-xs">{i + 1}</td>
                <td className="py-1.5 pr-3">
                  <span className={`token-badge token-${token.type}`}>
                    {token.type}
                  </span>
                </td>
                <td className="py-1.5 pr-3 font-mono text-text-primary">
                  {token.value || '(empty)'}
                </td>
                <td className="py-1.5 pr-3 text-text-secondary font-mono text-xs">{token.line}</td>
                <td className="py-1.5 text-text-secondary font-mono text-xs">{token.column}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
