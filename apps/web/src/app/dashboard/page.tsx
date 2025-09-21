'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { CodeEditor } from '@/components/code-editor/CodeEditor'
import { 
  Plus, 
  FolderOpen, 
  Users, 
  GitBranch, 
  Zap, 
  Activity,
  TrendingUp,
  Clock,
  Star,
  Settings
} from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const [selectedProject, setSelectedProject] = useState<string | null>(null)

  // Mock data - in a real app, this would come from API
  const projects = [
    {
      id: '1',
      name: 'E-commerce API',
      description: 'RESTful API for e-commerce platform',
      language: 'TypeScript',
      framework: 'Express.js',
      lastModified: '2 hours ago',
      members: 3,
      status: 'active',
    },
    {
      id: '2',
      name: 'React Dashboard',
      description: 'Admin dashboard with analytics',
      language: 'JavaScript',
      framework: 'React',
      lastModified: '1 day ago',
      members: 2,
      status: 'active',
    },
    {
      id: '3',
      name: 'Mobile App Backend',
      description: 'Backend services for mobile app',
      language: 'Python',
      framework: 'FastAPI',
      lastModified: '3 days ago',
      members: 5,
      status: 'archived',
    },
  ]

  const recentActivity = [
    {
      id: '1',
      type: 'commit',
      message: 'Added user authentication',
      project: 'E-commerce API',
      timestamp: '2 hours ago',
      user: 'John Doe',
    },
    {
      id: '2',
      type: 'ai_generation',
      message: 'Generated API documentation',
      project: 'E-commerce API',
      timestamp: '4 hours ago',
      user: 'AI Assistant',
    },
    {
      id: '3',
      type: 'deployment',
      message: 'Deployed to production',
      project: 'React Dashboard',
      timestamp: '1 day ago',
      user: 'Jane Smith',
    },
  ]

  const stats = {
    totalProjects: 12,
    activeCollaborators: 8,
    aiRequests: 156,
    deployments: 24,
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Dashboard</h1>
              <p className="text-muted-foreground">Welcome back! Here's what's happening with your projects.</p>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild>
                <Link href="/projects/new">
                  <Plus className="h-4 w-4 mr-2" />
                  New Project
                </Link>
              </Button>
              <Button variant="outline" size="icon">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
              <FolderOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalProjects}</div>
              <p className="text-xs text-muted-foreground">
                +2 from last month
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Collaborators</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeCollaborators}</div>
              <p className="text-xs text-muted-foreground">
                +1 from last week
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">AI Requests</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.aiRequests}</div>
              <p className="text-xs text-muted-foreground">
                +23 from yesterday
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Deployments</CardTitle>
              <GitBranch className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.deployments}</div>
              <p className="text-xs text-muted-foreground">
                +3 from last week
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="projects" className="space-y-4">
          <TabsList>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="activity">Recent Activity</TabsTrigger>
            <TabsTrigger value="editor">Code Editor</TabsTrigger>
          </TabsList>

          <TabsContent value="projects" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => (
                <Card 
                  key={project.id} 
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setSelectedProject(project.id)}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{project.name}</CardTitle>
                      <Badge variant={project.status === 'active' ? 'default' : 'secondary'}>
                        {project.status}
                      </Badge>
                    </div>
                    <CardDescription>{project.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Badge variant="outline">{project.language}</Badge>
                        <Badge variant="outline">{project.framework}</Badge>
                      </div>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {project.members} members
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {project.lastModified}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest updates across all your projects</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg border">
                      <div className="flex-shrink-0">
                        {activity.type === 'commit' && <GitBranch className="h-4 w-4 text-blue-500" />}
                        {activity.type === 'ai_generation' && <Zap className="h-4 w-4 text-purple-500" />}
                        {activity.type === 'deployment' && <Activity className="h-4 w-4 text-green-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{activity.message}</p>
                        <p className="text-xs text-muted-foreground">
                          {activity.project} • {activity.user} • {activity.timestamp}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="editor" className="space-y-4">
            <Card className="h-[600px]">
              <CardContent className="p-0 h-full">
                <CodeEditor
                  projectId={selectedProject || undefined}
                  language="javascript"
                  initialCode={`// Welcome to CodeCollab Dashboard!
// This is a live code editor with AI assistance

function greetUser(name) {
  return \`Hello, \${name}! Welcome to CodeCollab.\`;
}

// Try asking AI to generate tests for this function
const message = greetUser("Developer");
console.log(message);

// You can also ask AI to optimize this code
// or generate documentation automatically`}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

