import React, { useEffect, useState } from 'react';
import useCompilerStore from '../stores/compilerStore';

export default function Toolbar() {
  const {
    compile, compileStepByStep, togglePlay, nextStep, prevStep,
    isCompiling, isPlaying, isStepMode, debugMode, toggleDebugMode,
    exportResults, reset, lexerResult, samples, loadSamples, selectSample,
    playSpeed, setPlaySpeed,
  } = useCompilerStore();

  const [showSamples, setShowSamples] = useState(false);
  const hasResults = !!lexerResult;

  useEffect(() => {
    loadSamples();
  }, []);

  return (
    <div className="flex items-center justify-between px-4 py-2.5 border-b border-border-subtle bg-bg-secondary/80 backdrop-blur-sm">
      {/* Left: Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={compile}
          disabled={isCompiling}
          className="btn-primary"
          id="compile-btn"
        >
          {isCompiling ? (
            <span className="animate-spin">⏳</span>
          ) : (
            <span>▶</span>
          )}
          <span>Compile</span>
        </button>

        <button
          onClick={compileStepByStep}
          disabled={isCompiling}
          className="toolbar-btn text-accent-cyan"
          id="step-compile-btn"
        >
          <span>⏭</span>
          <span>Step Mode</span>
        </button>

        {isStepMode && (
          <>
            <div className="w-px h-6 bg-border-subtle mx-1"></div>

            <button onClick={prevStep} className="toolbar-btn text-text-secondary" title="Previous Step">
              ⏮
            </button>
            <button
              onClick={togglePlay}
              className={`toolbar-btn ${isPlaying ? 'text-accent-yellow' : 'text-accent-green'}`}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? '⏸' : '▶'}
            </button>
            <button onClick={nextStep} className="toolbar-btn text-text-secondary" title="Next Step">
              ⏭
            </button>

            {/* Speed control */}
            <select
              value={playSpeed}
              onChange={(e) => setPlaySpeed(Number(e.target.value))}
              className="bg-bg-tertiary border border-border-subtle rounded px-2 py-1 text-xs text-text-secondary"
            >
              <option value={200}>Fast</option>
              <option value={500}>Normal</option>
              <option value={1000}>Slow</option>
              <option value={2000}>Very Slow</option>
            </select>
          </>
        )}
      </div>

      {/* Right: Utilities */}
      <div className="flex items-center gap-2">
        <button
          onClick={toggleDebugMode}
          className={`toolbar-btn ${debugMode ? 'text-accent-purple' : 'text-text-muted'}`}
          title="Debug Mode"
        >
          🐛 <span className="hidden sm:inline">Debug</span>
        </button>

        {hasResults && (
          <button onClick={exportResults} className="toolbar-btn text-text-secondary" title="Export as JSON">
            ⬇ <span className="hidden sm:inline">Export</span>
          </button>
        )}

        {hasResults && (
          <button onClick={reset} className="toolbar-btn text-text-muted" title="Reset">
            ↺
          </button>
        )}

        <div className="w-px h-6 bg-border-subtle mx-1"></div>

        {/* Sample selector */}
        <div className="relative">
          <button
            onClick={() => setShowSamples(!showSamples)}
            className="toolbar-btn text-text-secondary"
            id="samples-btn"
          >
            📁 <span className="hidden sm:inline">Samples</span>
          </button>

          {showSamples && (
            <div className="absolute right-0 top-full mt-1 w-72 glass-panel z-50 py-2 max-h-80 overflow-auto shadow-2xl">
              {['valid', 'syntax_error', 'semantic_error'].map((cat) => {
                const catSamples = samples.filter((s) => s.category === cat);
                if (catSamples.length === 0) return null;
                return (
                  <div key={cat}>
                    <div className="px-3 py-1.5 text-[10px] text-text-muted uppercase tracking-wider">
                      {cat === 'valid' ? '✅ Valid Programs' :
                       cat === 'syntax_error' ? '❌ Syntax Errors' : '⚠️ Semantic Errors'}
                    </div>
                    {catSamples.map((sample) => (
                      <button
                        key={sample.id}
                        onClick={() => { selectSample(sample); setShowSamples(false); }}
                        className="w-full text-left px-3 py-2 hover:bg-white/[0.05] transition-colors"
                      >
                        <div className="text-sm text-text-primary">{sample.name}</div>
                        <div className="text-xs text-text-muted">{sample.description}</div>
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
