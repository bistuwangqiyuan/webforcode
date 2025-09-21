'use client';

import { motion } from 'framer-motion';
import { 
  FolderIcon,
  UsersIcon,
  CodeBracketIcon,
  CalendarIcon,
  EyeIcon,
  MoreHorizontalIcon
} from '@heroicons/react/24/outline';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatRelativeTime } from '@/lib/utils';

interface Project {
  id: string;
  name: string;
  description?: string;
  language: string;
  framework?: string;
  status: 'active' | 'archived' | 'deleted';
  visibility: 'private' | 'public' | 'unlisted';
  createdAt: Date;
  updatedAt: Date;
  members: Array<{
    id: string;
    user: {
      id: string;
      name?: string;
      email: string;
      image?: string;
    };
  }>;
}

interface ProjectCardProps {
  project: Project;
  onClick?: () => void;
  showActions?: boolean;
}

export function ProjectCard({ project, onClick, showActions = true }: ProjectCardProps) {
  const getLanguageIcon = (language: string) => {
    const icons: Record<string, string> = {
      javascript: '🟨',
      typescript: '🔷',
      python: '🐍',
      java: '☕',
      cpp: '⚡',
      rust: '🦀',
      go: '🐹',
      php: '🐘',
      react: '⚛️',
      vue: '💚',
      angular: '🅰️',
    };
    return icons[language.toLowerCase()] || '📄';
  };

  const getStatusColor = (status: Project['status']) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'archived':
        return 'bg-gray-100 text-gray-800';
      case 'deleted':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getVisibilityColor = (visibility: Project['visibility']) => {
    switch (visibility) {
      case 'public':
        return 'bg-blue-100 text-blue-800';
      case 'private':
        return 'bg-red-100 text-red-800';
      case 'unlisted':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <Card 
        className="p-6 cursor-pointer hover:shadow-md transition-shadow duration-200"
        onClick={onClick}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <FolderIcon className="h-6 w-6 text-gray-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 truncate max-w-[200px]">
                {project.name}
              </h3>
              <div className="flex items-center space-x-2 mt-1">
                <span className="text-sm text-gray-500">
                  {getLanguageIcon(project.language)} {project.language}
                </span>
                {project.framework && (
                  <span className="text-sm text-gray-500">
                    + {project.framework}
                  </span>
                )}
              </div>
            </div>
          </div>
          
          {showActions && (
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                // Handle menu actions
              }}
            >
              <MoreHorizontalIcon className="h-4 w-4" />
            </Button>
          )}
        </div>

        {project.description && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {project.description}
          </p>
        )}

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <UsersIcon className="h-4 w-4" />
              <span>{project.members.length}</span>
            </div>
            <div className="flex items-center space-x-1">
              <CalendarIcon className="h-4 w-4" />
              <span>{formatRelativeTime(project.updatedAt)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Badge className={getStatusColor(project.status)}>
              {project.status === 'active' ? '活跃' : 
               project.status === 'archived' ? '已归档' : '已删除'}
            </Badge>
            <Badge className={getVisibilityColor(project.visibility)}>
              {project.visibility === 'public' ? '公开' :
               project.visibility === 'private' ? '私有' : '未列出'}
            </Badge>
          </div>
          
          <div className="flex items-center space-x-1">
            {project.members.slice(0, 3).map((member, index) => (
              <div
                key={member.id}
                className="relative"
                style={{ zIndex: project.members.length - index }}
              >
                <img
                  src={member.user.image || `https://ui-avatars.com/api/?name=${member.user.name || member.user.email}&background=random`}
                  alt={member.user.name || member.user.email}
                  className="h-6 w-6 rounded-full border-2 border-white"
                />
              </div>
            ))}
            {project.members.length > 3 && (
              <span className="text-xs text-gray-500 ml-1">
                +{project.members.length - 3}
              </span>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

