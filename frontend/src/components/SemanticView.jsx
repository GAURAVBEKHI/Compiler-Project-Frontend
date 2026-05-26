import React from 'react';
import { motion } from 'framer-motion';
import useCompilerStore from '../stores/compilerStore';

const SCOPE_COLORS = {
  global: '#8b5cf6',
  if: '#ec4899',
  else: '#f472b6',
  while: '#f5a623',
  block: '#6b7280',
};

function getScopeColor(scope) {
  for (const [key, color] of Object.entries(SCOPE_COLORS)) {
    if (scope.startsWith(key)) return color;
  }
  return '#6b7280';
}

const TYPE_COLORS = {
  int: '#3b82f6',
  float: '#f5a623',
  string: '#00d68f',
  bool: '#ef4444',
};

export default function SemanticView() {
  const { semanticResult, isStepMode, currentPhase, currentStep, debugMode } = useCompilerStore();

  if (!semanticResult) {
    return (
      <div className="flex items-center justify-center h-full text-text-muted">
        <div className="text-center">
          <div className="text-4xl mb-3">📋</div>
          <p className="text-sm">Compile code to see semantic analysis</p>
        </div>
      </div>
    );
  }

  const symbols = semanticResult.symbolTable || [];
  const steps = semanticResult.steps || [];
  const errors = semanticResult.errors || [];

  const visibleSteps = isStepMode && currentPhase === 2
    ? steps.slice(0, currentStep + 1)
    : steps;

  return (
    <div className="h-full flex flex-col overflow-auto">
      {/* Stats bar */}
      <div className="flex items-center gap-4 px-4 py-2 border-b border-border-subtle text-xs text-text-secondary sticky top-0 z-10 bg-bg-card">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-accent-yellow"></span>
          {symbols.length} symbols
        </span>
        <span>{steps.length} steps</span>
        {errors.length > 0 && (
          <span className="text-accent-red">{errors.length} errors</span>
        )}
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-6">
        {/* Symbol Table */}
        <div>
          <h3 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
            <span className="w-1 h-4 rounded bg-accent-yellow"></span>
            Symbol Table
          </h3>
          {symbols.length > 0 ? (
            <div className="glass-panel-solid overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-text-muted text-xs uppercase tracking-wider border-b border-border-subtle">
                    <th className="px-4 py-2.5">Name</th>
                    <th className="px-4 py-2.5">Type</th>
                    <th className="px-4 py-2.5">Scope</th>
                    <th className="px-4 py-2.5">Line</th>
                  </tr>
                </thead>
                <tbody>
                  {symbols.map((sym, i) => (
                    <motion.tr
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="border-b border-border-subtle/30 hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-2 font-mono text-accent-cyan">{sym.name}</td>
                      <td className="px-4 py-2">
                        <span
                          className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium"
                          style={{
                            backgroundColor: `${TYPE_COLORS[sym.type] || '#6b7280'}20`,
                            color: TYPE_COLORS[sym.type] || '#6b7280',
                          }}
                        >
                          {sym.type}
                        </span>
                      </td>
                      <td className="px-4 py-2">
                        <span
                          className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono"
                          style={{
                            backgroundColor: `${getScopeColor(sym.scope)}15`,
                            color: getScopeColor(sym.scope),
                          }}
                        >
                          {sym.scope}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-text-secondary font-mono text-xs">{sym.line}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-text-muted text-sm">No symbols declared.</p>
          )}
        </div>

        {/* Analysis Steps (Debug Mode) */}
        {debugMode && (
          <div>
            <h3 className="text-sm font-semibold text-text-primary mb-3 flex items-center gap-2">
              <span className="w-1 h-4 rounded bg-accent-purple"></span>
              Analysis Trace
            </h3>
            <div className="space-y-1.5 max-h-60 overflow-auto">
              {visibleSteps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`flex items-start gap-3 px-3 py-1.5 rounded text-xs font-mono ${
                    step.action === 'error' ? 'bg-red-500/10 text-red-400' :
                    step.action === 'declare' ? 'bg-green-500/10 text-green-400' :
                    step.action === 'type_check' ? 'bg-yellow-500/10 text-yellow-400' :
                    'bg-white/[0.02] text-text-secondary'
                  }`}
                >
                  <span className="text-text-muted w-6 text-right shrink-0">
                    {step.step}
                  </span>
                  <span className="uppercase text-[10px] w-20 shrink-0 opacity-60">
                    {step.action}
                  </span>
                  <span className="flex-1">{step.description}</span>
                  {step.scope && (
                    <span className="text-text-muted">[{step.scope}]</span>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
