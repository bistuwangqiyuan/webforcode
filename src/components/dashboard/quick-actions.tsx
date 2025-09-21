'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  PlusIcon,
  SparklesIcon,
  RocketLaunchIcon,
  CodeBracketIcon,
  DocumentDuplicateIcon,
  FolderOpenIcon
} from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CreateProjectModal } from '@/components/projects/create-project-modal';
import { useRouter } from 'next/navigation';

export function QuickActions() {
  const [showCreateProject, setShowCreateProject] = useState(false);
  const router = useRouter();

  const actions = [
    {
      icon: PlusIcon,
      title: '新建项目',
      description: '创建一个新的代码项目',
      color: 'bg-blue-500',
      onClick: () => setShowCreateProject(true),
    },
    {
      icon: SparklesIcon,
      title: 'AI 代码生成',
      description: '使用 AI 快速生成代码',
      color: 'bg-purple-500',
      onClick: () => router.push('/ai-generator'),
    },
    {
      icon: RocketLaunchIcon,
      title: '快速部署',
      description: '一键部署您的应用',
      color: 'bg-green-500',
      onClick: () => router.push('/deploy'),
    },
    {
      icon: CodeBracketIcon,
      title: '代码模板',
      description: '从模板快速开始',
      color: 'bg-orange-500',
      onClick: () => router.push('/templates'),
    },
    {
      icon: DocumentDuplicateIcon,
      title: '导入项目',
      description: '从 Git 仓库导入',
      color: 'bg-indigo-500',
      onClick: () => router.push('/import'),
    },
    {
      icon: FolderOpenIcon,
      title: '浏览项目',
      description: '查看所有项目',
      color: 'bg-pink-500',
      onClick: () => router.push('/projects'),
    },
  ];

  return (
    <>
      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">快速操作</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {actions.map((action, index) => (
            <motion.div
              key={action.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Button
                variant="outline"
                className="h-auto p-4 flex flex-col items-center space-y-2 hover:shadow-md transition-all duration-200"
                onClick={action.onClick}
              >
                <div className={`p-3 rounded-lg ${action.color} text-white`}>
                  <action.icon className="h-6 w-6" />
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium text-gray-900">
                    {action.title}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {action.description}
                  </div>
                </div>
              </Button>
            </motion.div>
          ))}
        </div>
      </Card>

      <CreateProjectModal
        isOpen={showCreateProject}
        onClose={() => setShowCreateProject(false)}
      />
    </>
  );
}

