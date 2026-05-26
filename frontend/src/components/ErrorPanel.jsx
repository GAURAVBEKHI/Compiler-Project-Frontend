import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useCompilerStore from '../stores/compilerStore';

const ERROR_ICONS = {
  LexicalError: '🔤',
  SyntaxError_: '🔧',
  'Syntax Error': '🔧',
  SemanticError: '📋',
  'Semantic Error': '📋',
  NetworkError: '🌐',
};

function getErrorIcon(type) {
  for (const [key, icon] of Object.entries(ERROR_ICONS)) {
    if (type.includes(key)) return icon;
  }
  return '⚠️';
}

function getErrorColor(type) {
  if (type.includes('Lexical')) return 'border-accent-green';
  if (type.includes('Syntax')) return 'border-accent-blue';
  if (type.includes('Semantic')) return 'border-accent-yellow';
  return 'border-accent-red';
}

export default function ErrorPanel() {
  const { allErrors } = useCompilerStore();

  if (!allErrors || allErrors.length === 0) return null;

  return (
    <div className="border-t border-border-subtle">
      <div className="px-4 py-2 flex items-center gap-2 bg-red-500/5">
        <span className="text-accent-red text-xs font-semibold uppercase tracking-wider">
          ⚠ {allErrors.length} Error{allErrors.length > 1 ? 's' : ''}
        </span>
      </div>
      <div className="max-h-40 overflow-auto">
        <AnimatePresence>
          {allErrors.map((error, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`flex items-start gap-3 px-4 py-2.5 border-l-2 ${getErrorColor(error.type)} bg-red-500/[0.03] hover:bg-red-500/[0.06] transition-colors`}
            >
              <span className="text-sm mt-0.5">{getErrorIcon(error.type)}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-red-400 font-medium">{error.message}</p>
                {error.line > 0 && (
                  <p className="text-xs text-text-muted mt-0.5">
                    Line {error.line}{error.column > 0 ? `, Column ${error.column}` : ''}
                  </p>
                )}
              </div>
              <span className="text-[10px] text-text-muted uppercase tracking-wider shrink-0">
                {error.type.replace('_', '')}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
