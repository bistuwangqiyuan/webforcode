'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  PlusIcon,
  FolderIcon,
  UsersIcon,
  CodeBracketIcon,
  RocketLaunchIcon,
  ChartBarIcon,
  BellIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ProjectCard } from '@/components/projects/project-card';
import { QuickActions } from '@/components/dashboard/quick-actions';
import { RecentActivity } from '@/components/dashboard/recent-activity';
import { StatsOverview } from '@/components/dashboard/stats-overview';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { useProject } from '@/contexts/project-context';
import { useNotifications } from '@/contexts/notification-context';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { projects, loadProjects, isLoading } = useProject();
  const { notifications, unreadCount } = useNotifications();
  const [showCreateProject, setShowCreateProject] = useState(false);

  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session) {
      router.push('/auth/signin');
      return;
    }

    loadProjects();
  }, [session, status, router, loadProjects]);

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const recentProjects = projects.slice(0, 6);
  const totalProjects = projects.length;
  const activeProjects = projects.filter(p => p.status === 'active').length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">仪表板</h1>
              <div className="text-sm text-gray-500">
                欢迎回来，{session.user?.name || session.user?.email}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                className="relative"
                onClick={() => router.push('/notifications')}
              >
                <BellIcon className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push('/settings')}
              >
                <Cog6ToothIcon className="h-5 w-5" />
              </Button>
              
              <Button
                onClick={() => setShowCreateProject(true)}
                className="bg-primary-600 hover:bg-primary-700"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                新建项目
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <StatsOverview
            totalProjects={totalProjects}
            activeProjects={activeProjects}
            totalCollaborators={projects.reduce((sum, p) => sum + p.members.length, 0)}
            totalDeployments={0} // TODO: Implement deployment count
          />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <QuickActions />
            </motion.div>

            {/* Recent Projects */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">最近项目</h2>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push('/projects')}
                >
                  查看全部
                </Button>
              </div>

              {recentProjects.length === 0 ? (
                <Card className="p-8 text-center">
                  <FolderIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">还没有项目</h3>
                  <p className="text-gray-500 mb-4">创建您的第一个项目开始编码</p>
                  <Button onClick={() => setShowCreateProject(true)}>
                    <PlusIcon className="h-5 w-5 mr-2" />
                    创建项目
                  </Button>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {recentProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onClick={() => router.push(`/projects/${project.id}`)}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* Recent Activity */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <RecentActivity />
            </motion.div>

            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">快速统计</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <CodeBracketIcon className="h-5 w-5 text-blue-600" />
                      </div>
                      <span className="text-sm text-gray-600">代码行数</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">12,345</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <RocketLaunchIcon className="h-5 w-5 text-green-600" />
                      </div>
                      <span className="text-sm text-gray-600">部署次数</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">28</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <UsersIcon className="h-5 w-5 text-purple-600" />
                      </div>
                      <span className="text-sm text-gray-600">协作者</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">{projects.reduce((sum, p) => sum + p.members.length, 0)}</span>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

