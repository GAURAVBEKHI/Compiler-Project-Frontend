import React from 'react';
import useCompilerStore from '../stores/compilerStore';

export default function PerformanceMetrics() {
  const { performance } = useCompilerStore();

  if (!performance || Object.keys(performance).length === 0) return null;

  const phases = [
    { key: 'lexer', label: 'Lexer', color: '#00d68f' },
    { key: 'parser', label: 'Parser', color: '#3b82f6' },
    { key: 'semantic', label: 'Semantic', color: '#f5a623' },
    { key: 'icg', label: 'ICG', color: '#ef4444' },
  ];

  const total = performance.total || 0;

  return (
    <div className="flex items-center gap-4 px-4 py-1.5 border-t border-border-subtle bg-bg-primary/50 text-xs">
      <span className="text-text-muted">⏱</span>
      {phases.map((p) => {
        const time = performance[p.key];
        if (time === undefined) return null;
        const pct = total > 0 ? (time / total) * 100 : 0;
        return (
          <span key={p.key} className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: p.color }}></span>
            <span className="text-text-secondary">{p.label}:</span>
            <span className="text-text-primary font-mono">{time}ms</span>
            <span className="text-text-muted">({pct.toFixed(0)}%)</span>
          </span>
        );
      })}
      <span className="ml-auto text-text-primary font-mono font-semibold">
        Total: {total}ms
      </span>
    </div>
  );
}
