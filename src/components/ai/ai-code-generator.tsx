'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  SparklesIcon, 
  CodeBracketIcon,
  DocumentTextIcon,
  CpuChipIcon,
  LightBulbIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MonacoCodeEditor } from '@/components/code-editor/monaco-editor';
import { cn } from '@/lib/utils';

interface CodeGeneration {
  id: string;
  prompt: string;
  generatedCode: string;
  language: string;
  framework?: string;
  status: 'pending' | 'generating' | 'completed' | 'error';
  createdAt: Date;
}

interface AICodeGeneratorProps {
  onCodeGenerated?: (code: string, language: string) => void;
  className?: string;
}

export function AICodeGenerator({ onCodeGenerated, className }: AICodeGeneratorProps) {
  const [prompt, setPrompt] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [selectedFramework, setSelectedFramework] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [generations, setGenerations] = useState<CodeGeneration[]>([]);
  const [activeTab, setActiveTab] = useState<'prompt' | 'code' | 'history'>('prompt');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const languages = [
    { value: 'javascript', label: 'JavaScript', icon: '🟨' },
    { value: 'typescript', label: 'TypeScript', icon: '🔷' },
    { value: 'python', label: 'Python', icon: '🐍' },
    { value: 'java', label: 'Java', icon: '☕' },
    { value: 'cpp', label: 'C++', icon: '⚡' },
    { value: 'rust', label: 'Rust', icon: '🦀' },
    { value: 'go', label: 'Go', icon: '🐹' },
    { value: 'php', label: 'PHP', icon: '🐘' },
  ];

  const frameworks = {
    javascript: ['React', 'Vue.js', 'Angular', 'Node.js', 'Express'],
    typescript: ['React', 'Vue.js', 'Angular', 'Node.js', 'Express', 'Next.js'],
    python: ['Django', 'Flask', 'FastAPI', 'PyTorch', 'TensorFlow'],
    java: ['Spring Boot', 'Spring MVC', 'Hibernate', 'Maven', 'Gradle'],
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    const generationId = Date.now().toString();
    
    // Add to history
    const newGeneration: CodeGeneration = {
      id: generationId,
      prompt,
      generatedCode: '',
      language: selectedLanguage,
      framework: selectedFramework,
      status: 'generating',
      createdAt: new Date(),
    };

    setGenerations(prev => [newGeneration, ...prev]);
    setActiveTab('code');

    try {
      // Simulate API call - replace with actual OpenAI integration
      const response = await fetch('/api/ai/generate-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          language: selectedLanguage,
          framework: selectedFramework,
        }),
      });

      if (!response.ok) {
        throw new Error('生成失败');
      }

      const data = await response.json();
      
      setGeneratedCode(data.code);
      
      // Update generation in history
      setGenerations(prev => 
        prev.map(gen => 
          gen.id === generationId 
            ? { ...gen, generatedCode: data.code, status: 'completed' as const }
            : gen
        )
      );

      onCodeGenerated?.(data.code, selectedLanguage);
    } catch (error) {
      console.error('Code generation error:', error);
      
      // Update generation with error status
      setGenerations(prev => 
        prev.map(gen => 
          gen.id === generationId 
            ? { ...gen, status: 'error' as const }
            : gen
        )
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUseGeneration = (generation: CodeGeneration) => {
    setGeneratedCode(generation.generatedCode);
    setSelectedLanguage(generation.language);
    setSelectedFramework(generation.framework || '');
    setActiveTab('code');
  };

  const getStatusIcon = (status: CodeGeneration['status']) => {
    switch (status) {
      case 'generating':
        return <ArrowPathIcon className="h-4 w-4 animate-spin text-blue-500" />;
      case 'completed':
        return <CheckCircleIcon className="h-4 w-4 text-green-500" />;
      case 'error':
        return <ExclamationTriangleIcon className="h-4 w-4 text-red-500" />;
      default:
        return <div className="h-4 w-4 rounded-full bg-gray-300" />;
    }
  };

  return (
    <div className={cn('bg-white rounded-xl border border-gray-200 shadow-soft', className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-r from-primary-500 to-accent-500 rounded-lg">
            <SparklesIcon className="h-6 w-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">AI 代码生成器</h3>
            <p className="text-sm text-gray-600">描述您的需求，AI 将为您生成代码</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveTab('prompt')}
            className={activeTab === 'prompt' ? 'bg-primary-50 text-primary-700' : ''}
          >
            <DocumentTextIcon className="h-4 w-4 mr-2" />
            输入
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveTab('code')}
            className={activeTab === 'code' ? 'bg-primary-50 text-primary-700' : ''}
          >
            <CodeBracketIcon className="h-4 w-4 mr-2" />
            代码
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveTab('history')}
            className={activeTab === 'history' ? 'bg-primary-50 text-primary-700' : ''}
          >
            <LightBulbIcon className="h-4 w-4 mr-2" />
            历史
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'prompt' && (
            <motion.div
              key="prompt"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-6"
            >
              {/* Language Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  编程语言
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {languages.map((lang) => (
                    <button
                      key={lang.value}
                      onClick={() => setSelectedLanguage(lang.value)}
                      className={cn(
                        'flex items-center space-x-2 p-3 rounded-lg border text-sm font-medium transition-colors',
                        selectedLanguage === lang.value
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      )}
                    >
                      <span>{lang.icon}</span>
                      <span>{lang.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Framework Selection */}
              {frameworks[selectedLanguage as keyof typeof frameworks] && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    框架/库 (可选)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {frameworks[selectedLanguage as keyof typeof frameworks].map((framework) => (
                      <button
                        key={framework}
                        onClick={() => setSelectedFramework(
                          selectedFramework === framework ? '' : framework
                        )}
                        className={cn(
                          'px-3 py-2 rounded-lg border text-sm font-medium transition-colors',
                          selectedFramework === framework
                            ? 'border-primary-500 bg-primary-50 text-primary-700'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        )}
                      >
                        {framework}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Prompt Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  描述您的需求
                </label>
                <textarea
                  ref={textareaRef}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="例如：创建一个用户注册API，包含邮箱验证和密码加密..."
                  className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-500">
                    {prompt.length}/1000 字符
                  </span>
                  <Button
                    onClick={handleGenerate}
                    disabled={!prompt.trim() || isGenerating}
                    className="bg-gradient-to-r from-primary-600 to-accent-600 hover:from-primary-700 hover:to-accent-700"
                  >
                    {isGenerating ? (
                      <>
                        <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                        生成中...
                      </>
                    ) : (
                      <>
                        <CpuChipIcon className="h-4 w-4 mr-2" />
                        生成代码
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'code' && (
            <motion.div
              key="code"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <MonacoCodeEditor
                value={generatedCode}
                onChange={setGeneratedCode}
                language={selectedLanguage}
                onRun={() => console.log('Run code:', generatedCode)}
                onDebug={() => console.log('Debug code:', generatedCode)}
                onFormat={() => console.log('Format code')}
                isLoading={isGenerating}
                className="h-96"
              />
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="space-y-4">
                {generations.length === 0 ? (
                  <div className="text-center py-12">
                    <LightBulbIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">暂无生成历史</p>
                  </div>
                ) : (
                  generations.map((generation) => (
                    <div
                      key={generation.id}
                      className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors cursor-pointer"
                      onClick={() => handleUseGeneration(generation)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-sm text-gray-900 mb-2">
                            {generation.prompt}
                          </p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span>{generation.language}</span>
                            {generation.framework && (
                              <span>{generation.framework}</span>
                            )}
                            <span>{generation.createdAt.toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(generation.status)}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

