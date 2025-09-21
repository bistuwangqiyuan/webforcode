'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  CodeBracketIcon, 
  CpuChipIcon, 
  UsersIcon,
  RocketLaunchIcon,
  PlayIcon
} from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export function HeroSection() {
  const [email, setEmail] = useState('');

  const handleGetStarted = () => {
    // Handle email signup
    console.log('Email signup:', email);
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-white to-accent-50">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] -z-10" />
      
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-32">
        <div className="text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <Badge variant="secondary" className="px-4 py-2 text-sm font-medium">
              🚀 下一代代码协作平台
            </Badge>
          </motion.div>

          {/* Main heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mx-auto max-w-4xl text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl lg:text-7xl"
          >
            用AI驱动的
            <span className="bg-gradient-to-r from-primary-600 to-accent-600 bg-clip-text text-transparent">
              代码生成
            </span>
            与协作平台
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600 sm:text-xl"
          >
            面向技术开发者和高级用户的高端平台，结合实时AI辅助编程和代码协作功能，
            支持多种编程语言、框架，实现代码的快速生成、调试和部署。
          </motion.p>

          {/* CTA Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mx-auto mt-10 flex max-w-md gap-4"
          >
            <Input
              type="email"
              placeholder="输入您的邮箱地址"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1"
            />
            <Button onClick={handleGetStarted} size="lg" className="px-8">
              立即开始
            </Button>
          </motion.div>

          {/* Demo button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-6"
          >
            <Button variant="outline" size="lg" className="group">
              <PlayIcon className="mr-2 h-5 w-5 transition-transform group-hover:scale-110" />
              观看演示
            </Button>
          </motion.div>

          {/* Feature highlights */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100">
                <CodeBracketIcon className="h-6 w-6 text-primary-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                AI代码生成
              </h3>
              <p className="mt-2 text-sm text-gray-600">
                智能生成高质量代码
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-success-100">
                <UsersIcon className="h-6 w-6 text-success-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                实时协作
              </h3>
              <p className="mt-2 text-sm text-gray-600">
                多人同时编辑和审查
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-warning-100">
                <CpuChipIcon className="h-6 w-6 text-warning-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                智能调试
              </h3>
              <p className="mt-2 text-sm text-gray-600">
                自动检测和修复错误
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent-100">
                <RocketLaunchIcon className="h-6 w-6 text-accent-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">
                一键部署
              </h3>
              <p className="mt-2 text-sm text-gray-600">
                自动构建和部署
              </p>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="mt-20 border-t border-gray-200 pt-16"
          >
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-900">10,000+</div>
                <div className="mt-2 text-sm text-gray-600">活跃开发者</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-900">50,000+</div>
                <div className="mt-2 text-sm text-gray-600">生成的项目</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-900">99.9%</div>
                <div className="mt-2 text-sm text-gray-600">平台可用性</div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

