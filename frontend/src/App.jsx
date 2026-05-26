import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CodeEditor from './components/CodeEditor';
import PhaseTabs from './components/PhaseTabs';
import TokensView from './components/TokensView';
import ParseTreeView from './components/ParseTreeView';
import SemanticView from './components/SemanticView';
import IRCodeView from './components/IRCodeView';
import ErrorPanel from './components/ErrorPanel';
import Toolbar from './components/Toolbar';
import ExecutionTimeline from './components/ExecutionTimeline';
import DebugPanel from './components/DebugPanel';
import PerformanceMetrics from './components/PerformanceMetrics';
import useCompilerStore from './stores/compilerStore';

const PHASE_VIEWS = {
  tokens: TokensView,
  parseTree: ParseTreeView,
  semantic: SemanticView,
  irCode: IRCodeView,
};

export default function App() {
  const { activeTab, isCompiling } = useCompilerStore();

  const ActiveView = PHASE_VIEWS[activeTab] || TokensView;

  return (
    <div className="h-screen w-screen flex flex-col bg-bg-primary bg-grid-pattern overflow-hidden">
      {/* ═══ Header ═══ */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-border-subtle bg-bg-secondary/60 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-green to-accent-blue flex items-center justify-center text-sm font-bold text-bg-primary">
            ⚡
          </div>
          <div>
            <h1 className="text-base font-semibold text-text-primary tracking-tight">
              Interactive Compiler Visualizer
            </h1>
            <p className="text-[11px] text-text-muted -mt-0.5">
              Lexer → Parser → Semantic → ICG
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isCompiling && (
            <motion.div
              className="flex items-center gap-2 text-xs text-accent-green"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <motion.div
                className="w-2 h-2 rounded-full bg-accent-green"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
              Compiling...
            </motion.div>
          )}
          <span className="text-xs text-text-muted font-mono px-2 py-1 rounded bg-bg-tertiary border border-border-subtle">
            v1.0
          </span>
        </div>
      </header>

      {/* ═══ Toolbar ═══ */}
      <Toolbar />

      {/* ═══ Main Content ═══ */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Code Editor */}
        <div className="w-[45%] min-w-[350px] border-r border-border-subtle flex flex-col">
          <div className="flex-1 overflow-hidden">
            <CodeEditor />
          </div>

          {/* Execution Timeline */}
          <ExecutionTimeline />
        </div>

        {/* Right: Output Panels */}
        <div className="flex-1 flex flex-col overflow-hidden bg-bg-card">
          {/* Tabs */}
          <PhaseTabs />

          {/* Phase View */}
          <div className="flex-1 overflow-hidden relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="h-full"
              >
                <ActiveView />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Debug Panel */}
          <AnimatePresence>
            <DebugPanel />
          </AnimatePresence>

          {/* Error Panel */}
          <ErrorPanel />
        </div>
      </div>

      {/* ═══ Performance Metrics Footer ═══ */}
      <PerformanceMetrics />
    </div>
  );
}
