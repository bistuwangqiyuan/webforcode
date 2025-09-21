'use client'

import { Button } from '@/components/ui/button'
import { useSession, signIn } from 'next-auth/react'
import { ArrowRight, Code, Users, Zap, Shield } from 'lucide-react'
import Link from 'next/link'

export function Hero() {
  const { data: session } = useSession()

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container relative mx-auto px-4 py-24 sm:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-8 inline-flex items-center rounded-full border bg-muted/50 px-4 py-2 text-sm">
            <Zap className="mr-2 h-4 w-4 text-primary" />
            <span>AI-Powered Code Generation & Real-time Collaboration</span>
          </div>
          
          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Build Better Code,{' '}
            <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Together
            </span>
          </h1>
          
          <p className="mb-8 text-lg text-muted-foreground sm:text-xl lg:text-2xl">
            The ultimate platform for developers who want to leverage AI for code generation, 
            real-time collaboration, and seamless deployment. Transform your development workflow 
            with intelligent automation and team collaboration.
          </p>
          
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            {session ? (
              <Button asChild size="lg" className="text-lg px-8 py-6">
                <Link href="/dashboard">
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            ) : (
              <Button 
                size="lg" 
                className="text-lg px-8 py-6"
                onClick={() => signIn()}
              >
                Start Building Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            )}
            <Button variant="outline" size="lg" className="text-lg px-8 py-6" asChild>
              <Link href="#features">
                View Features
              </Link>
            </Button>
          </div>
        </div>

        {/* Feature highlights */}
        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 rounded-full bg-primary/10 p-3">
              <Code className="h-6 w-6 text-primary" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">AI Code Generation</h3>
            <p className="text-sm text-muted-foreground">
              Generate high-quality code with AI assistance for multiple languages and frameworks
            </p>
          </div>
          
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 rounded-full bg-primary/10 p-3">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Real-time Collaboration</h3>
            <p className="text-sm text-muted-foreground">
              Work together seamlessly with live editing, comments, and code review
            </p>
          </div>
          
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 rounded-full bg-primary/10 p-3">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">Enterprise Security</h3>
            <p className="text-sm text-muted-foreground">
              Bank-grade security with MFA, encryption, and role-based access control
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

