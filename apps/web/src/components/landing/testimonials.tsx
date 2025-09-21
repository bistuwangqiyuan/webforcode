import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Star } from 'lucide-react'

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Senior Full-Stack Developer',
    company: 'TechCorp',
    avatar: '/avatars/sarah.jpg',
    content: 'CodeCollab has revolutionized how our team works. The AI code generation saves us hours every day, and the real-time collaboration features are incredible.',
    rating: 5,
  },
  {
    name: 'Michael Rodriguez',
    role: 'CTO',
    company: 'StartupXYZ',
    avatar: '/avatars/michael.jpg',
    content: 'The deployment automation and CI/CD integration have streamlined our development process. We can now ship features 3x faster than before.',
    rating: 5,
  },
  {
    name: 'Emily Johnson',
    role: 'Lead Developer',
    company: 'DevStudio',
    avatar: '/avatars/emily.jpg',
    content: 'The code review automation and security scanning have significantly improved our code quality. The team loves the collaborative features.',
    rating: 5,
  },
  {
    name: 'David Kim',
    role: 'Engineering Manager',
    company: 'CloudTech',
    avatar: '/avatars/david.jpg',
    content: 'CodeCollab\'s analytics and insights help us make data-driven decisions about our development process. The ROI has been incredible.',
    rating: 5,
  },
  {
    name: 'Lisa Wang',
    role: 'Principal Engineer',
    company: 'InnovateLab',
    avatar: '/avatars/lisa.jpg',
    content: 'The AI-assisted debugging and performance optimization features are game-changers. Our code runs faster and has fewer bugs.',
    rating: 5,
  },
  {
    name: 'Alex Thompson',
    role: 'Software Architect',
    company: 'DataFlow Inc',
    avatar: '/avatars/alex.jpg',
    content: 'The custom workflows and integrations make CodeCollab fit perfectly into our existing toolchain. Highly recommended for any development team.',
    rating: 5,
  },
]

export function Testimonials() {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Loved by developers worldwide
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            See what our community of developers has to say about CodeCollab.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="h-full">
              <CardContent className="p-6">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                
                <blockquote className="text-sm text-muted-foreground mb-4">
                  "{testimonial.content}"
                </blockquote>
                
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                    <AvatarFallback>
                      {testimonial.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium text-sm">{testimonial.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {testimonial.role} at {testimonial.company}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span>4.9/5 average rating from 10,000+ developers</span>
          </div>
        </div>
      </div>
    </section>
  )
}

