import { create } from 'zustand';
import { compileCode, fetchSamples } from '../api/compiler';

const useCompilerStore = create((set, get) => ({
  // ── Source Code ──
  sourceCode: `int x = 5;\nint y = 10;\nint z = x + y;\nprint(z);`,

  // ── Compilation Results ──
  lexerResult: null,
  parserResult: null,
  semanticResult: null,
  icgResult: null,
  allErrors: [],
  performance: {},

  // ── UI State ──
  activeTab: 'tokens',
  isCompiling: false,
  isStepMode: false,
  currentPhase: 0,      // 0-3 for the 4 phases
  currentStep: 0,       // step within current phase
  isPlaying: false,
  debugMode: false,
  playSpeed: 500,        // ms between steps

  // ── Samples ──
  samples: [],
  selectedSample: null,

  // ── Play interval ref ──
  _playInterval: null,

  // ── Actions ──
  setSourceCode: (code) => set({ sourceCode: code }),

  setActiveTab: (tab) => set({ activeTab: tab }),

  toggleDebugMode: () => set((s) => ({ debugMode: !s.debugMode })),

  setPlaySpeed: (speed) => set({ playSpeed: speed }),

  compile: async () => {
    const { sourceCode } = get();
    set({ isCompiling: true, allErrors: [], currentPhase: 0, currentStep: 0 });

    try {
      const result = await compileCode(sourceCode);
      set({
        lexerResult: result.lexer,
        parserResult: result.parser,
        semanticResult: result.semantic,
        icgResult: result.icg,
        allErrors: result.errors || [],
        performance: result.performance || {},
        currentPhase: 3,
        isCompiling: false,
      });
    } catch (error) {
      set({
        isCompiling: false,
        allErrors: [{ type: 'NetworkError', message: error.message, line: 0, column: 0 }],
      });
    }
  },

  compileStepByStep: async () => {
    const { sourceCode } = get();
    set({
      isCompiling: true,
      isStepMode: true,
      allErrors: [],
      currentPhase: 0,
      currentStep: 0,
      lexerResult: null,
      parserResult: null,
      semanticResult: null,
      icgResult: null,
    });

    try {
      const result = await compileCode(sourceCode);
      set({
        lexerResult: result.lexer,
        parserResult: result.parser,
        semanticResult: result.semantic,
        icgResult: result.icg,
        allErrors: result.errors || [],
        performance: result.performance || {},
        isCompiling: false,
        currentPhase: 0,
        currentStep: 0,
        activeTab: 'tokens',
      });
    } catch (error) {
      set({
        isCompiling: false,
        isStepMode: false,
        allErrors: [{ type: 'NetworkError', message: error.message, line: 0, column: 0 }],
      });
    }
  },

  nextStep: () => {
    const state = get();
    const phases = ['tokens', 'parseTree', 'semantic', 'irCode'];
    const phaseSteps = [
      state.lexerResult?.steps?.length || 0,
      state.parserResult?.steps?.length || 0,
      state.semanticResult?.steps?.length || 0,
      state.icgResult?.steps?.length || 0,
    ];

    let { currentPhase, currentStep } = state;
    const maxSteps = phaseSteps[currentPhase];

    if (currentStep < maxSteps - 1) {
      currentStep++;
    } else if (currentPhase < 3) {
      currentPhase++;
      currentStep = 0;
    } else {
      // Reached the end
      set({ isPlaying: false, isStepMode: false });
      const interval = get()._playInterval;
      if (interval) clearInterval(interval);
      set({ _playInterval: null });
      return;
    }

    set({
      currentPhase,
      currentStep,
      activeTab: phases[currentPhase],
    });
  },

  prevStep: () => {
    const state = get();
    const phases = ['tokens', 'parseTree', 'semantic', 'irCode'];
    const phaseSteps = [
      state.lexerResult?.steps?.length || 0,
      state.parserResult?.steps?.length || 0,
      state.semanticResult?.steps?.length || 0,
      state.icgResult?.steps?.length || 0,
    ];

    let { currentPhase, currentStep } = state;

    if (currentStep > 0) {
      currentStep--;
    } else if (currentPhase > 0) {
      currentPhase--;
      currentStep = Math.max(0, phaseSteps[currentPhase] - 1);
    }

    set({
      currentPhase,
      currentStep,
      activeTab: phases[currentPhase],
    });
  },

  togglePlay: () => {
    const state = get();
    if (state.isPlaying) {
      // Pause
      if (state._playInterval) clearInterval(state._playInterval);
      set({ isPlaying: false, _playInterval: null });
    } else {
      // Play
      const interval = setInterval(() => {
        get().nextStep();
      }, get().playSpeed);
      set({ isPlaying: true, _playInterval: interval });
    }
  },

  loadSamples: async () => {
    try {
      const result = await fetchSamples();
      set({ samples: result.samples || [] });
    } catch {
      // Fallback samples if server is down
      set({ samples: [] });
    }
  },

  selectSample: (sample) => {
    set({
      sourceCode: sample.code,
      selectedSample: sample,
      lexerResult: null,
      parserResult: null,
      semanticResult: null,
      icgResult: null,
      allErrors: [],
      currentPhase: 0,
      currentStep: 0,
      isStepMode: false,
      isPlaying: false,
    });
  },

  exportResults: () => {
    const state = get();
    const exportData = {
      sourceCode: state.sourceCode,
      lexer: state.lexerResult,
      parser: state.parserResult,
      semantic: state.semanticResult,
      icg: state.icgResult,
      errors: state.allErrors,
      performance: state.performance,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compiler-output-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  reset: () => {
    const interval = get()._playInterval;
    if (interval) clearInterval(interval);
    set({
      lexerResult: null,
      parserResult: null,
      semanticResult: null,
      icgResult: null,
      allErrors: [],
      performance: {},
      currentPhase: 0,
      currentStep: 0,
      isStepMode: false,
      isPlaying: false,
      _playInterval: null,
    });
  },
}));

export default useCompilerStore;
