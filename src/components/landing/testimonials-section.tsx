'use client';

import { motion } from 'framer-motion';
import { StarIcon } from '@heroicons/react/24/solid';

const testimonials = [
  {
    name: '张工程师',
    role: '高级前端工程师',
    company: '阿里巴巴',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=64&h=64&fit=crop&crop=face',
    content: 'WebForCode 的 AI 代码生成功能太强大了，帮我节省了大量时间。实时协作功能让团队开发效率提升了 50%。',
    rating: 5,
  },
  {
    name: '李经理',
    role: '技术总监',
    company: '腾讯',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=64&h=64&fit=crop&crop=face',
    content: '作为一个技术管理者，我最看重的是平台的稳定性和安全性。WebForCode 在这两方面都做得很好，团队协作功能也很完善。',
    rating: 5,
  },
  {
    name: '王开发者',
    role: '全栈工程师',
    company: '字节跳动',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=64&h=64&fit=crop&crop=face',
    content: '从代码编写到部署，WebForCode 提供了一站式解决方案。AI 调试功能帮我快速定位了很多问题，大大提升了开发效率。',
    rating: 5,
  },
  {
    name: '陈架构师',
    role: '系统架构师',
    company: '美团',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=64&h=64&fit=crop&crop=face',
    content: '平台的微服务部署和监控功能非常专业，帮助我们快速构建和部署复杂的分布式系统。团队协作体验也很棒。',
    rating: 5,
  },
  {
    name: '刘工程师',
    role: 'DevOps 工程师',
    company: '京东',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=64&h=64&fit=crop&crop=face',
    content: 'CI/CD 流水线配置非常简单直观，支持多种云平台，部署速度快，监控功能完善。是 DevOps 工程师的好帮手。',
    rating: 5,
  },
  {
    name: '赵开发者',
    role: '移动端工程师',
    company: '滴滴',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=64&h=64&fit=crop&crop=face',
    content: '跨平台开发支持很好，代码同步功能让我的移动端和 Web 端开发工作变得更加高效。AI 代码审查功能也很实用。',
    rating: 5,
  },
];

export function TestimonialsSection() {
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
            用户评价
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto"
          >
            来自知名科技公司的开发者们分享他们的使用体验
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-white p-6 rounded-xl shadow-soft hover:shadow-medium transition-shadow duration-300 border border-gray-100"
            >
              <div className="flex items-center mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <StarIcon key={i} className="h-5 w-5 text-yellow-400" />
                ))}
              </div>
              
              <p className="text-gray-700 mb-6 leading-relaxed">
                "{testimonial.content}"
              </p>
              
              <div className="flex items-center">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  className="h-12 w-12 rounded-full mr-4"
                />
                <div>
                  <div className="font-semibold text-gray-900">
                    {testimonial.name}
                  </div>
                  <div className="text-sm text-gray-600">
                    {testimonial.role}
                  </div>
                  <div className="text-sm text-primary-600 font-medium">
                    {testimonial.company}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-16 bg-gradient-to-r from-primary-600 to-accent-600 rounded-2xl p-8 text-white text-center"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="text-3xl font-bold mb-2">10,000+</div>
              <div className="text-primary-100">活跃开发者</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">50,000+</div>
              <div className="text-primary-100">成功项目</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">99.9%</div>
              <div className="text-primary-100">平台可用性</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">4.9/5</div>
              <div className="text-primary-100">用户评分</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

