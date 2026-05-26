import React from 'react';
import Editor from '@monaco-editor/react';
import useCompilerStore from '../stores/compilerStore';

export default function CodeEditor() {
  const { sourceCode, setSourceCode, allErrors } = useCompilerStore();

  const handleEditorDidMount = (editor, monaco) => {
    // Set custom theme
    monaco.editor.defineTheme('compiler-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: 'c678dd', fontStyle: 'bold' },
        { token: 'identifier', foreground: 'e06c75' },
        { token: 'number', foreground: 'd19a66' },
        { token: 'string', foreground: '98c379' },
        { token: 'comment', foreground: '5c6370', fontStyle: 'italic' },
        { token: 'operator', foreground: '56b6c2' },
        { token: 'delimiter', foreground: 'abb2bf' },
      ],
      colors: {
        'editor.background': '#12121a',
        'editor.foreground': '#e8e8f0',
        'editor.lineHighlightBackground': '#1a1a28',
        'editorLineNumber.foreground': '#5a5a75',
        'editorLineNumber.activeForeground': '#9898b0',
        'editor.selectionBackground': '#3b82f640',
        'editorCursor.foreground': '#00d68f',
        'editorIndentGuide.background': '#2a2a3d',
        'editorGutter.background': '#12121a',
      },
    });
    monaco.editor.setTheme('compiler-dark');

    // Add error markers
    if (allErrors.length > 0) {
      const markers = allErrors
        .filter((e) => e.line > 0)
        .map((error) => ({
          severity: monaco.MarkerSeverity.Error,
          startLineNumber: error.line,
          startColumn: error.column || 1,
          endLineNumber: error.line,
          endColumn: error.column ? error.column + 10 : 100,
          message: error.message,
        }));
      monaco.editor.setModelMarkers(editor.getModel(), 'compiler', markers);
    }
  };

  const handleChange = (value) => {
    setSourceCode(value || '');
  };

  return (
    <div className="h-full flex flex-col">
      {/* Editor Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border-subtle bg-bg-secondary/50">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
          </div>
          <span className="text-text-secondary text-xs font-mono ml-2">source.cv</span>
        </div>
        <span className="text-text-muted text-xs">
          {sourceCode.split('\n').length} lines
        </span>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1">
        <Editor
          height="100%"
          defaultLanguage="c"
          value={sourceCode}
          onChange={handleChange}
          onMount={handleEditorDidMount}
          options={{
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            fontLigatures: true,
            lineHeight: 24,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            padding: { top: 12, bottom: 12 },
            renderLineHighlight: 'line',
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            bracketPairColorization: { enabled: true },
            automaticLayout: true,
            tabSize: 4,
            wordWrap: 'on',
          }}
        />
      </div>
    </div>
  );
}
