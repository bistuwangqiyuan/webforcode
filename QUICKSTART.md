# 🚀 CodeCollab Quick Start Guide

Welcome to CodeCollab! This guide will help you get up and running in just a few minutes.

## Prerequisites

Before you begin, make sure you have the following installed:

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **Docker & Docker Compose** - [Download here](https://www.docker.com/products/docker-desktop)
- **Git** - [Download here](https://git-scm.com/)

## 🏃‍♂️ Quick Start (5 minutes)

### Option 1: Automated Setup (Recommended)

**For Windows users:**
```bash
# Run the automated setup script
scripts\start-dev.bat
```

**For macOS/Linux users:**
```bash
# Make the script executable and run it
chmod +x scripts/setup.sh
./scripts/setup.sh

# Then start the development environment
chmod +x scripts/start-dev.sh
./scripts/start-dev.sh
```

### Option 2: Manual Setup

1. **Clone and install dependencies:**
   ```bash
   git clone <your-repo-url>
   cd codecollab
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   # Copy environment templates
   cp apps/api/env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env.local
   
   # Edit the files with your configuration
   # At minimum, update:
   # - DATABASE_URL in apps/api/.env
   # - OPENAI_API_KEY in apps/api/.env (optional, for AI features)
   ```

3. **Start infrastructure:**
   ```bash
   # Start PostgreSQL and Redis
   docker-compose up -d postgres redis
   ```

4. **Set up database:**
   ```bash
   # Generate Prisma client
   cd packages/database
   npm run generate
   
   # Run migrations
   npm run migrate
   
   # (Optional) Seed with sample data
   npm run seed
   cd ../..
   ```

5. **Start development servers:**
   ```bash
   # Start both frontend and backend
   npm run dev
   ```

## 🌐 Access Your Application

Once everything is running, you can access:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Health Check**: http://localhost:3001/health
- **Database Studio**: Run `npm run db:studio` and open http://localhost:5555

## 🎯 First Steps

1. **Create an Account**: Visit http://localhost:3000 and sign up
2. **Create a Project**: Click "New Project" and choose your language/framework
3. **Try AI Features**: Use the code editor to generate code with AI assistance
4. **Invite Collaborators**: Share your project with team members
5. **Deploy Your Code**: Use the one-click deployment feature

## 🔧 Available Commands

```bash
# Development
npm run dev              # Start all services
npm run dev:web          # Start frontend only
npm run dev:api          # Start backend only

# Building
npm run build            # Build all applications
npm run build:web        # Build frontend
npm run build:api        # Build backend

# Database
npm run db:migrate       # Run migrations
npm run db:seed          # Seed database
npm run db:studio        # Open Prisma Studio

# Docker
npm run docker:up        # Start all services with Docker
npm run docker:down      # Stop all services
npm run docker:logs      # View logs

# Testing & Quality
npm run test             # Run tests
npm run lint             # Lint code
npm run type-check       # TypeScript checking
```

## 🛠️ Configuration

### Environment Variables

**Required for basic functionality:**
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret for JWT tokens
- `NEXTAUTH_SECRET` - NextAuth.js secret

**Required for AI features:**
- `OPENAI_API_KEY` - Your OpenAI API key

**Optional:**
- `SMTP_*` - Email configuration for notifications
- `REDIS_URL` - Redis connection for caching
- `AWS_*` - AWS credentials for file storage

### Database Setup

The application uses PostgreSQL with Prisma ORM. The database schema is automatically created when you run migrations.

**Default connection:**
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/codecollab?schema=public"
```

## 🎨 Features Overview

### ✅ Implemented Features

- **User Authentication**: Sign up, login, password reset
- **Project Management**: Create, edit, delete projects
- **Real-time Collaboration**: Live editing with multiple users
- **AI Code Generation**: Generate code with AI assistance
- **Code Review**: Automated code analysis and suggestions
- **Version Control**: Built-in Git-like functionality
- **File Management**: Create, edit, delete files and folders
- **Deployment**: One-click deployment to cloud platforms
- **Team Management**: Invite members, role-based permissions
- **Responsive Design**: Works on desktop, tablet, and mobile

### 🚧 Advanced Features (Coming Soon)

- **Mobile App**: React Native mobile application
- **Plugin System**: Extensible plugin architecture
- **Advanced Analytics**: Detailed project metrics
- **Enterprise SSO**: SAML/OAuth integration
- **Advanced Security**: Enhanced security features

## 🐛 Troubleshooting

### Common Issues

**Port already in use:**
```bash
# Kill processes on ports 3000 and 3001
npx kill-port 3000 3001
```

**Database connection issues:**
```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# View database logs
docker-compose logs postgres
```

**Docker issues:**
```bash
# Restart Docker services
docker-compose down
docker-compose up -d
```

**Node modules issues:**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

### Getting Help

- **Documentation**: Check the full README.md
- **Issues**: Create an issue on GitHub
- **Community**: Join our Discord server
- **Email**: support@codecollab.com

## 🚀 Next Steps

1. **Explore the Dashboard**: Familiarize yourself with the interface
2. **Create Your First Project**: Start coding with AI assistance
3. **Invite Team Members**: Collaborate in real-time
4. **Deploy Your Code**: Use the deployment features
5. **Customize Settings**: Configure your preferences
6. **Join the Community**: Connect with other developers

## 📚 Learn More

- [Full Documentation](README.md)
- [API Documentation](docs/api.md)
- [Contributing Guide](CONTRIBUTING.md)
- [Security Guide](docs/security.md)

---

**Happy Coding! 🎉**

If you encounter any issues or have questions, don't hesitate to reach out for help.

