import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Code, 
  GitBranch, 
  Zap, 
  Users, 
  Shield, 
  Cloud, 
  TestTube, 
  MessageSquare,
  BarChart3,
  Settings
} from 'lucide-react'

const features = [
  {
    icon: Code,
    title: 'AI Code Generation',
    description: 'Generate production-ready code with AI assistance. Support for 50+ languages and frameworks with intelligent context awareness.',
  },
  {
    icon: Users,
    title: 'Real-time Collaboration',
    description: 'Work together seamlessly with live editing, cursor tracking, and instant synchronization across all team members.',
  },
  {
    icon: GitBranch,
    title: 'Built-in Version Control',
    description: 'Integrated Git workflow with branching, merging, and pull requests. No external tools needed.',
  },
  {
    icon: TestTube,
    title: 'Automated Testing',
    description: 'AI-generated test cases with one-click execution. Comprehensive testing coverage for all your code.',
  },
  {
    icon: Cloud,
    title: 'One-Click Deployment',
    description: 'Deploy to AWS, Azure, or GCP with a single click. Automated CI/CD pipelines included.',
  },
  {
    icon: Shield,
    title: 'Enterprise Security',
    description: 'Bank-grade security with MFA, end-to-end encryption, and role-based access control.',
  },
  {
    icon: Zap,
    title: 'Performance Optimization',
    description: 'AI-powered code analysis with automatic performance suggestions and optimization recommendations.',
  },
  {
    icon: MessageSquare,
    title: 'Smart Code Review',
    description: 'Automated code review with AI insights, security scanning, and best practice recommendations.',
  },
  {
    icon: BarChart3,
    title: 'Analytics & Insights',
    description: 'Comprehensive project analytics, team productivity metrics, and code quality insights.',
  },
  {
    icon: Settings,
    title: 'Custom Workflows',
    description: 'Create custom development workflows and integrate with your favorite tools and services.',
  },
]

export function Features() {
  return (
    <section id="features" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to build amazing software
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            From AI-powered code generation to seamless team collaboration, 
            CodeCollab provides all the tools you need for modern development.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="group hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="mb-4 rounded-lg bg-primary/10 p-3 w-fit">
                  <feature.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
                <CardDescription className="text-base">
                  {feature.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-muted-foreground">
            Ready to experience the future of development?
          </p>
        </div>
      </div>
    </section>
  )
}

