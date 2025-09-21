'use client';

import { motion } from 'framer-motion';
import { 
  CodeBracketIcon,
  GitBranchIcon,
  RocketLaunchIcon,
  UsersIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import { Card } from '@/components/ui/card';
import { formatRelativeTime } from '@/lib/utils';

interface Activity {
  id: string;
  type: 'code' | 'deploy' | 'collaboration' | 'file' | 'branch';
  title: string;
  description: string;
  timestamp: Date;
  user?: {
    name: string;
    avatar?: string;
  };
}

// Mock data - replace with real data from API
const mockActivities: Activity[] = [
  {
    id: '1',
    type: 'code',
    title: '更新了 main.js',
    description: '修复了用户认证逻辑中的bug',
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    user: {
      name: '张三',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face',
    },
  },
  {
    id: '2',
    type: 'deploy',
    title: '部署到生产环境',
    description: 'v1.2.3 成功部署到 AWS',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    user: {
      name: '李四',
      avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=32&h=32&fit=crop&crop=face',
    },
  },
  {
    id: '3',
    type: 'collaboration',
    title: '邀请新成员',
    description: '王五 加入了 React 项目',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
    user: {
      name: '赵六',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face',
    },
  },
  {
    id: '4',
    type: 'branch',
    title: '创建新分支',
    description: 'feature/user-dashboard 分支已创建',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
    user: {
      name: '孙七',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=32&h=32&fit=crop&crop=face',
    },
  },
  {
    id: '5',
    type: 'file',
    title: '添加新文件',
    description: 'components/UserProfile.tsx 已创建',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8), // 8 hours ago
    user: {
      name: '周八',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=32&h=32&fit=crop&crop=face',
    },
  },
];

const getActivityIcon = (type: Activity['type']) => {
  switch (type) {
    case 'code':
      return CodeBracketIcon;
    case 'deploy':
      return RocketLaunchIcon;
    case 'collaboration':
      return UsersIcon;
    case 'file':
      return DocumentTextIcon;
    case 'branch':
      return GitBranchIcon;
    default:
      return CodeBracketIcon;
  }
};

const getActivityColor = (type: Activity['type']) => {
  switch (type) {
    case 'code':
      return 'text-blue-600 bg-blue-100';
    case 'deploy':
      return 'text-green-600 bg-green-100';
    case 'collaboration':
      return 'text-purple-600 bg-purple-100';
    case 'file':
      return 'text-orange-600 bg-orange-100';
    case 'branch':
      return 'text-indigo-600 bg-indigo-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

export function RecentActivity() {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">最近活动</h3>
        <button className="text-sm text-primary-600 hover:text-primary-700">
          查看全部
        </button>
      </div>

      <div className="space-y-4">
        {mockActivities.map((activity, index) => {
          const Icon = getActivityIcon(activity.type);
          const colorClass = getActivityColor(activity.type);

          return (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className={`p-2 rounded-lg ${colorClass}`}>
                <Icon className="h-4 w-4" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <p className="text-sm font-medium text-gray-900">
                    {activity.title}
                  </p>
                  <span className="text-xs text-gray-500">
                    {formatRelativeTime(activity.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {activity.description}
                </p>
                
                {activity.user && (
                  <div className="flex items-center space-x-2 mt-2">
                    <img
                      src={activity.user.avatar}
                      alt={activity.user.name}
                      className="h-5 w-5 rounded-full"
                    />
                    <span className="text-xs text-gray-500">
                      {activity.user.name}
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {mockActivities.length === 0 && (
        <div className="text-center py-8">
          <CodeBracketIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无最近活动</p>
        </div>
      )}
    </Card>
  );
}

