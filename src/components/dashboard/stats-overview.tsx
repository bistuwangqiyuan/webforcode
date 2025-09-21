'use client';

import { motion } from 'framer-motion';
import { 
  FolderIcon,
  UsersIcon,
  RocketLaunchIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import { Card } from '@/components/ui/card';

interface StatsOverviewProps {
  totalProjects: number;
  activeProjects: number;
  totalCollaborators: number;
  totalDeployments: number;
}

export function StatsOverview({
  totalProjects,
  activeProjects,
  totalCollaborators,
  totalDeployments,
}: StatsOverviewProps) {
  const stats = [
    {
      name: '总项目数',
      value: totalProjects,
      icon: FolderIcon,
      color: 'bg-blue-500',
      change: '+12%',
      changeType: 'positive' as const,
    },
    {
      name: '活跃项目',
      value: activeProjects,
      icon: ChartBarIcon,
      color: 'bg-green-500',
      change: '+8%',
      changeType: 'positive' as const,
    },
    {
      name: '协作者',
      value: totalCollaborators,
      icon: UsersIcon,
      color: 'bg-purple-500',
      change: '+23%',
      changeType: 'positive' as const,
    },
    {
      name: '部署次数',
      value: totalDeployments,
      icon: RocketLaunchIcon,
      color: 'bg-orange-500',
      change: '+5%',
      changeType: 'positive' as const,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.name}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
        >
          <Card className="p-6 hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className={`p-3 rounded-lg ${stat.color} text-white`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600">
                  {stat.name}
                </p>
                <div className="flex items-baseline">
                  <p className="text-2xl font-semibold text-gray-900">
                    {stat.value}
                  </p>
                  <p className={`ml-2 text-sm font-medium ${
                    stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {stat.change}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

