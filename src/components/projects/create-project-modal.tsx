'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  XMarkIcon,
  FolderIcon,
  CodeBracketIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useProject } from '@/contexts/project-context';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateProjectModal({ isOpen, onClose }: CreateProjectModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    language: 'javascript',
    framework: '',
    visibility: 'private' as 'private' | 'public' | 'unlisted',
  });
  const [isCreating, setIsCreating] = useState(false);
  const { createProject } = useProject();

  const languages = [
    { value: 'javascript', label: 'JavaScript', icon: '🟨', color: 'bg-yellow-100' },
    { value: 'typescript', label: 'TypeScript', icon: '🔷', color: 'bg-blue-100' },
    { value: 'python', label: 'Python', icon: '🐍', color: 'bg-green-100' },
    { value: 'java', label: 'Java', icon: '☕', color: 'bg-orange-100' },
    { value: 'cpp', label: 'C++', icon: '⚡', color: 'bg-blue-100' },
    { value: 'rust', label: 'Rust', icon: '🦀', color: 'bg-red-100' },
    { value: 'go', label: 'Go', icon: '🐹', color: 'bg-cyan-100' },
    { value: 'php', label: 'PHP', icon: '🐘', color: 'bg-purple-100' },
  ];

  const frameworks = {
    javascript: ['React', 'Vue.js', 'Angular', 'Node.js', 'Express'],
    typescript: ['React', 'Vue.js', 'Angular', 'Node.js', 'Express', 'Next.js'],
    python: ['Django', 'Flask', 'FastAPI', 'PyTorch', 'TensorFlow'],
    java: ['Spring Boot', 'Spring MVC', 'Hibernate', 'Maven', 'Gradle'],
  };

  const templates = [
    {
      name: 'React 应用',
      description: '现代化的 React 单页应用模板',
      language: 'typescript',
      framework: 'React',
      icon: '⚛️',
    },
    {
      name: 'Node.js API',
      description: 'RESTful API 服务器模板',
      language: 'javascript',
      framework: 'Express',
      icon: '🚀',
    },
    {
      name: 'Vue.js 应用',
      description: 'Vue.js 3 + Vite 应用模板',
      language: 'javascript',
      framework: 'Vue.js',
      icon: '💚',
    },
    {
      name: 'Python Web 应用',
      description: 'Flask 快速开发模板',
      language: 'python',
      framework: 'Flask',
      icon: '🐍',
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setIsCreating(true);
    try {
      await createProject({
        name: formData.name,
        description: formData.description,
        language: formData.language,
        framework: formData.framework || undefined,
        visibility: formData.visibility,
        status: 'active',
      });
      onClose();
      resetForm();
    } catch (error) {
      console.error('Failed to create project:', error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleTemplateSelect = (template: typeof templates[0]) => {
    setFormData(prev => ({
      ...prev,
      name: template.name,
      language: template.language,
      framework: template.framework,
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      language: 'javascript',
      framework: '',
      visibility: 'private',
    });
  };

  const handleClose = () => {
    onClose();
    resetForm();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50"
              onClick={handleClose}
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-primary-100 rounded-lg">
                    <FolderIcon className="h-6 w-6 text-primary-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">创建新项目</h2>
                    <p className="text-sm text-gray-600">设置项目的基本信息</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClose}
                >
                  <XMarkIcon className="h-5 w-5" />
                </Button>
              </div>

              {/* Content */}
              <div className="p-6">
                {/* Templates */}
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">从模板开始</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {templates.map((template) => (
                      <Card
                        key={template.name}
                        className="p-3 cursor-pointer hover:border-primary-300 transition-colors"
                        onClick={() => handleTemplateSelect(template)}
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-lg">{template.icon}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {template.name}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {template.description}
                            </p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Project Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      项目名称 *
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="输入项目名称"
                      required
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      项目描述
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="描述您的项目..."
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>

                  {/* Language */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      编程语言 *
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {languages.map((lang) => (
                        <button
                          key={lang.value}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, language: lang.value }))}
                          className={`p-3 rounded-lg border text-sm font-medium transition-colors ${
                            formData.language === lang.value
                              ? 'border-primary-500 bg-primary-50 text-primary-700'
                              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center space-x-2">
                            <span>{lang.icon}</span>
                            <span>{lang.label}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Framework */}
                  {frameworks[formData.language as keyof typeof frameworks] && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        框架/库 (可选)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {frameworks[formData.language as keyof typeof frameworks].map((framework) => (
                          <button
                            key={framework}
                            type="button"
                            onClick={() => setFormData(prev => ({ 
                              ...prev, 
                              framework: prev.framework === framework ? '' : framework 
                            }))}
                            className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                              formData.framework === framework
                                ? 'border-primary-500 bg-primary-50 text-primary-700'
                                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {framework}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Visibility */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      项目可见性
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { value: 'private', label: '私有', desc: '仅项目成员可见' },
                        { value: 'public', label: '公开', desc: '所有人可见' },
                        { value: 'unlisted', label: '未列出', desc: '有链接的人可见' },
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, visibility: option.value as any }))}
                          className={`p-3 rounded-lg border text-left transition-colors ${
                            formData.visibility === option.value
                              ? 'border-primary-500 bg-primary-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="font-medium text-gray-900">{option.label}</div>
                          <div className="text-xs text-gray-500">{option.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleClose}
                    >
                      取消
                    </Button>
                    <Button
                      type="submit"
                      disabled={!formData.name.trim() || isCreating}
                      className="bg-primary-600 hover:bg-primary-700"
                    >
                      {isCreating ? (
                        <>
                          <SparklesIcon className="h-4 w-4 mr-2 animate-spin" />
                          创建中...
                        </>
                      ) : (
                        <>
                          <CodeBracketIcon className="h-4 w-4 mr-2" />
                          创建项目
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}

