'use client';

import { useEffect, useRef, useState } from 'react';
import { Editor } from '@monaco-editor/react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { 
  PlayIcon, 
  StopIcon, 
  BugAntIcon,
  CodeBracketIcon,
  DocumentDuplicateIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import { cn } from '@/lib/utils';

interface MonacoCodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: string;
  theme?: string;
  readOnly?: boolean;
  className?: string;
  onRun?: () => void;
  onDebug?: () => void;
  onFormat?: () => void;
  isLoading?: boolean;
}

export function MonacoCodeEditor({
  value,
  onChange,
  language,
  theme,
  readOnly = false,
  className,
  onRun,
  onDebug,
  onFormat,
  isLoading = false,
}: MonacoCodeEditorProps) {
  const { resolvedTheme } = useTheme();
  const editorRef = useRef<any>(null);
  const [isRunning, setIsRunning] = useState(false);

  const editorTheme = theme || (resolvedTheme === 'dark' ? 'vs-dark' : 'light');

  const handleEditorDidMount = (editor: any) => {
    editorRef.current = editor;
    
    // Configure editor settings
    editor.updateOptions({
      fontSize: 14,
      lineHeight: 1.5,
      fontFamily: 'JetBrains Mono, Fira Code, Consolas, monospace',
      minimap: { enabled: true },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      wordWrap: 'on',
      formatOnPaste: true,
      formatOnType: true,
      suggestOnTriggerCharacters: true,
      acceptSuggestionOnEnter: 'on',
      tabCompletion: 'on',
      wordBasedSuggestions: 'off',
      parameterHints: {
        enabled: true,
      },
      hover: {
        enabled: true,
      },
      lightbulb: {
        enabled: true,
      },
    });

    // Add keyboard shortcuts
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRun?.();
    });

    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyP, () => {
      onFormat?.();
    });
  };

  const handleRun = async () => {
    if (isRunning) return;
    
    setIsRunning(true);
    try {
      await onRun?.();
    } finally {
      setIsRunning(false);
    }
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(value);
      // You can add a toast notification here
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const resetEditor = () => {
    if (editorRef.current) {
      editorRef.current.setValue('');
    }
  };

  return (
    <div className={cn('relative border border-gray-200 rounded-lg overflow-hidden', className)}>
      {/* Editor Toolbar */}
      <div className="flex items-center justify-between bg-gray-50 border-b border-gray-200 px-4 py-2">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-700">
            {language.toUpperCase()}
          </span>
          {isLoading && (
            <div className="flex items-center space-x-1">
              <ArrowPathIcon className="h-4 w-4 animate-spin text-primary-600" />
              <span className="text-xs text-gray-500">处理中...</span>
            </div>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={copyToClipboard}
            disabled={!value}
          >
            <DocumentDuplicateIcon className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={resetEditor}
            disabled={!value}
          >
            <ArrowPathIcon className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onFormat}
            disabled={!value || readOnly}
          >
            <CodeBracketIcon className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onDebug}
            disabled={!value || readOnly}
          >
            <BugAntIcon className="h-4 w-4" />
          </Button>

          <Button
            size="sm"
            onClick={handleRun}
            disabled={!value || isRunning || readOnly}
            className="bg-green-600 hover:bg-green-700"
          >
            {isRunning ? (
              <StopIcon className="h-4 w-4" />
            ) : (
              <PlayIcon className="h-4 w-4" />
            )}
            {isRunning ? '运行中...' : '运行'}
          </Button>
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="h-96">
        <Editor
          height="100%"
          language={language}
          value={value}
          onChange={(newValue) => onChange(newValue || '')}
          theme={editorTheme}
          onMount={handleEditorDidMount}
          options={{
            readOnly,
            selectOnLineNumbers: true,
            roundedSelection: false,
            cursorStyle: 'line',
            automaticLayout: true,
            wordWrap: 'on',
            lineNumbers: 'on',
            glyphMargin: true,
            folding: true,
            lineDecorationsWidth: 10,
            lineNumbersMinChars: 3,
            renderLineHighlight: 'gutter',
            scrollBeyondLastLine: false,
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  );
}

