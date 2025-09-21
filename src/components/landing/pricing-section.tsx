'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const plans = [
  {
    name: '免费版',
    price: '¥0',
    period: '永久免费',
    description: '适合个人学习和小型项目',
    features: [
      '5 个项目',
      '1GB 存储空间',
      '基础 AI 代码生成',
      '社区支持',
      '基础协作功能',
    ],
    limitations: [
      '不支持私有仓库',
      '有限的自定义选项',
      '标准部署选项',
    ],
    cta: '开始使用',
    popular: false,
    color: 'border-gray-200',
  },
  {
    name: '专业版',
    price: '¥99',
    period: '每月',
    description: '适合专业开发者和团队',
    features: [
      '无限项目',
      '50GB 存储空间',
      '高级 AI 代码生成',
      '优先技术支持',
      '完整协作功能',
      '私有仓库',
      '自定义 CI/CD',
      '高级分析工具',
    ],
    limitations: [],
    cta: '升级到专业版',
    popular: true,
    color: 'border-primary-500',
  },
  {
    name: '企业版',
    price: '¥299',
    period: '每月',
    description: '适合大型企业和组织',
    features: [
      '无限项目',
      '无限存储空间',
      '企业级 AI 功能',
      '24/7 专属支持',
      '高级安全功能',
      'SSO 集成',
      '自定义部署选项',
      '团队管理工具',
      '审计日志',
      'SLA 保证',
    ],
    limitations: [],
    cta: '联系销售',
    popular: false,
    color: 'border-gray-200',
  },
];

export function PricingSection() {
  const [isAnnual, setIsAnnual] = useState(false);

  const getDiscountedPrice = (price: string) => {
    if (!isAnnual) return price;
    const numPrice = parseInt(price.replace('¥', ''));
    const discounted = Math.floor(numPrice * 12 * 0.8); // 20% discount for annual
    return `¥${discounted}`;
  };

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-bold text-gray-900 sm:text-4xl lg:text-5xl"
          >
            选择适合您的计划
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto"
          >
            从免费版开始，随时升级到更高版本，享受更多功能和更好的服务。
          </motion.p>

          {/* Billing Toggle */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-8 flex items-center justify-center space-x-4"
          >
            <span className={`text-sm ${!isAnnual ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
              月付
            </span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isAnnual ? 'bg-primary-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isAnnual ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`text-sm ${isAnnual ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
              年付
            </span>
            {isAnnual && (
              <Badge className="bg-green-100 text-green-800">
                节省 20%
              </Badge>
            )}
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative bg-white rounded-2xl shadow-soft hover:shadow-medium transition-all duration-300 border-2 ${plan.color} ${
                plan.popular ? 'scale-105' : ''
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary-600 text-white px-4 py-1">
                    最受欢迎
                  </Badge>
                </div>
              )}

              <div className="p-8">
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    {plan.name}
                  </h3>
                  <p className="text-gray-600 mb-4">{plan.description}</p>
                  <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold text-gray-900">
                      {getDiscountedPrice(plan.price)}
                    </span>
                    <span className="text-gray-500 ml-2">
                      /{isAnnual ? '年' : '月'}
                    </span>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-center">
                      <CheckIcon className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                  {plan.limitations.map((limitation, limitationIndex) => (
                    <div key={limitationIndex} className="flex items-center">
                      <XMarkIcon className="h-5 w-5 text-gray-400 mr-3 flex-shrink-0" />
                      <span className="text-gray-500">{limitation}</span>
                    </div>
                  ))}
                </div>

                <Button
                  className={`w-full ${
                    plan.popular
                      ? 'bg-primary-600 hover:bg-primary-700'
                      : 'bg-gray-900 hover:bg-gray-800'
                  }`}
                  size="lg"
                >
                  {plan.cta}
                </Button>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-16 text-center"
        >
          <p className="text-gray-600 mb-4">
            需要自定义解决方案？联系我们获取企业级服务。
          </p>
          <Button variant="outline" size="lg">
            联系销售团队
          </Button>
        </motion.div>
      </div>
    </section>
  );
}

