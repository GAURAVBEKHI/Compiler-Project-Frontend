import React from 'react';
import { motion } from 'framer-motion';
import useCompilerStore from '../stores/compilerStore';

function highlightTAC(instruction) {
  // Color-code different parts of TAC instructions
  return instruction
    .replace(/^(t\d+)(\s*=)/, '<span class="text-accent-cyan">$1</span>$2')
    .replace(/= (t\d+)/g, '= <span class="text-accent-cyan">$1</span>')
    .replace(/([\+\-\*\/])/g, '<span class="text-accent-yellow">$1</span>')
    .replace(/\b(if_false|goto|print)\b/g, '<span class="text-purple-400 font-semibold">$1</span>')
    .replace(/(L\d+):/g, '<span class="text-pink-400 font-semibold">$1</span>:')
    .replace(/goto (L\d+)/g, 'goto <span class="text-pink-400">$1</span>')
    .replace(/(if_false .+ goto) (L\d+)/g, '$1 <span class="text-pink-400">$2</span>')
    .replace(/"([^"]*)"/g, '<span class="text-green-400">"$1"</span>');
}

export default function IRCodeView() {
  const { icgResult, isStepMode, currentPhase, currentStep } = useCompilerStore();

  if (!icgResult) {
    return (
      <div className="flex items-center justify-center h-full text-text-muted">
        <div className="text-center">
          <div className="text-4xl mb-3">⚙️</div>
          <p className="text-sm">Compile code to see intermediate code</p>
        </div>
      </div>
    );
  }

  const instructions = icgResult.instructions || [];
  const visibleCount = isStepMode && currentPhase === 3
    ? Math.min(currentStep + 1, instructions.length)
    : instructions.length;

  return (
    <div className="h-full flex flex-col">
      {/* Stats bar */}
      <div className="flex items-center gap-4 px-4 py-2 border-b border-border-subtle text-xs text-text-secondary">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-accent-red"></span>
          Three-Address Code
        </span>
        <span>{instructions.length} instructions</span>
        <span>{icgResult.tempCount} temporaries</span>
        <span>{icgResult.labelCount} labels</span>
      </div>

      {/* TAC output */}
      <div className="flex-1 overflow-auto p-4">
        <div className="glass-panel-solid p-4 font-mono text-sm">
          {instructions.length === 0 ? (
            <p className="text-text-muted">No instructions generated (check for errors above).</p>
          ) : (
            <div className="space-y-0.5">
              {instructions.slice(0, visibleCount).map((instr, i) => {
                const isLabel = instr.endsWith(':');
                return (
                  <motion.div
                    key={i}
                    initial={isStepMode ? { opacity: 0, x: -10 } : false}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.15 }}
                    className={`flex items-center gap-3 px-3 py-1 rounded hover:bg-white/[0.03] transition-colors ${
                      isLabel ? 'mt-3' : ''
                    }`}
                  >
                    <span className="text-text-muted w-8 text-right text-xs select-none">
                      {i + 1}
                    </span>
                    <span
                      className={`flex-1 ${isLabel ? 'text-pink-400 font-semibold' : 'text-text-primary'}`}
                      dangerouslySetInnerHTML={{
                        __html: isLabel ? instr : highlightTAC(instr),
                      }}
                    />
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-text-muted">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-accent-cyan"></span>
            Temporaries (t1, t2...)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-pink-400"></span>
            Labels (L1, L2...)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-purple-400"></span>
            Control flow
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-accent-yellow"></span>
            Operators
          </span>
        </div>
      </div>
    </div>
  );
}
