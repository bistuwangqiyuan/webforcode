'use client';

import { motion } from 'framer-motion';
import { 
  CodeBracketIcon,
  UsersIcon,
  RocketLaunchIcon,
  CpuChipIcon,
  ShieldCheckIcon,
  CloudIcon,
  BugAntIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';

const features = [
  {
    icon: CodeBracketIcon,
    title: 'AI 代码生成',
    description: '使用先进的 AI 技术，根据您的需求自动生成高质量的代码，支持多种编程语言和框架。',
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: UsersIcon,
    title: '实时协作',
    description: '多人同时编辑代码，实时同步变更，支持代码审查和评论，提升团队协作效率。',
    color: 'from-purple-500 to-pink-500',
  },
  {
    icon: RocketLaunchIcon,
    title: '一键部署',
    description: '集成主流云平台，支持一键部署到 AWS、Azure、GCP 等，自动化 CI/CD 流水线。',
    color: 'from-green-500 to-emerald-500',
  },
  {
    icon: CpuChipIcon,
    title: '智能调试',
    description: '内置强大的调试工具，支持断点调试、变量监控、性能分析，快速定位和修复问题。',
    color: 'from-orange-500 to-red-500',
  },
  {
    icon: ShieldCheckIcon,
    title: '安全可靠',
    description: '企业级安全防护，SSL 加密传输，多因素身份验证，确保您的代码和数据安全。',
    color: 'from-indigo-500 to-blue-500',
  },
  {
    icon: CloudIcon,
    title: '云端同步',
    description: '所有代码自动云端备份，多设备同步，随时随地访问您的项目，永不丢失。',
    color: 'from-teal-500 to-cyan-500',
  },
  {
    icon: BugAntIcon,
    title: '自动测试',
    description: '智能生成单元测试用例，自动化测试运行，确保代码质量和稳定性。',
    color: 'from-pink-500 to-rose-500',
  },
  {
    icon: ChartBarIcon,
    title: '性能监控',
    description: '实时监控应用性能，智能分析瓶颈，提供优化建议，提升应用运行效率。',
    color: 'from-yellow-500 to-orange-500',
  },
];

export function FeaturesSection() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-bold text-gray-900 sm:text-4xl lg:text-5xl"
          >
            强大的功能特性
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto"
          >
            为开发者提供全方位的代码开发、协作和部署解决方案，
            让编程变得更加高效和愉悦。
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group"
            >
              <div className="bg-white p-6 rounded-xl shadow-soft hover:shadow-medium transition-all duration-300 border border-gray-100 group-hover:border-gray-200 h-full">
                <div className={`inline-flex p-3 rounded-lg bg-gradient-to-r ${feature.color} mb-4`}>
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

