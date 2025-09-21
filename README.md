# WebForCode - 高端代码生成与协作平台

一个面向技术开发者和高级用户的现代化代码生成与协作平台，结合了实时AI辅助编程和代码协作功能。

## 🚀 功能特性

### 核心功能
- **AI 代码生成**: 使用 OpenAI GPT-4 根据需求自动生成高质量代码
- **实时协作**: 多人同时编辑代码，实时同步变更
- **智能调试**: 内置调试工具，支持断点调试和性能分析
- **一键部署**: 集成主流云平台，支持自动化 CI/CD
- **版本控制**: 内置 Git 功能，支持分支管理和代码审查

### 技术特性
- **多语言支持**: JavaScript, TypeScript, Python, Java, C++, Rust, Go, PHP
- **框架集成**: React, Vue.js, Angular, Django, Flask, Spring Boot 等
- **云原生**: Docker 容器化，Kubernetes 编排
- **安全可靠**: SSL 加密，多因素认证，数据备份

## 🛠️ 技术栈

### 前端
- **Next.js 14** - React 全栈框架
- **TypeScript** - 类型安全的 JavaScript
- **Tailwind CSS** - 实用优先的 CSS 框架
- **Framer Motion** - 动画库
- **Monaco Editor** - VS Code 编辑器核心

### 后端
- **Node.js + Express** - 服务器端 JavaScript 运行时
- **NextAuth.js** - 身份认证
- **Prisma** - 现代化数据库 ORM
- **Socket.io** - 实时通信
- **OpenAI API** - AI 代码生成

### 数据库
- **PostgreSQL** - 主数据库
- **Redis** - 缓存和会话存储

### 部署
- **Docker** - 容器化
- **Kubernetes** - 容器编排
- **Nginx** - 反向代理
- **Prometheus + Grafana** - 监控

## 📦 安装和运行

### 环境要求
- Node.js 18.0.0 或更高版本
- PostgreSQL 15 或更高版本
- Redis 7 或更高版本
- Docker (可选)

### 1. 克隆项目
```bash
git clone <repository-url>
cd webforcode-platform
```

### 2. 安装依赖
```bash
npm install
```

### 3. 环境配置
复制环境变量模板：
```bash
cp env.example .env.local
```

编辑 `.env.local` 文件，配置必要的环境变量：
```env
# 数据库
DATABASE_URL="postgresql://username:password@localhost:5432/webforcode?schema=public"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret-key"

# OAuth 提供商
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# OpenAI API
OPENAI_API_KEY="your-openai-api-key"

# Redis
REDIS_URL="redis://localhost:6379"
```

### 4. 数据库设置
```bash
# 生成 Prisma 客户端
npx prisma generate

# 运行数据库迁移
npx prisma db push

# 可选：填充示例数据
npx prisma db seed
```

### 5. 启动开发服务器
```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

## 🐳 Docker 部署

### 使用 Docker Compose
```bash
# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

### 单独构建和运行
```bash
# 构建镜像
docker build -t webforcode-platform .

# 运行容器
docker run -p 3000:3000 webforcode-platform
```

## 📊 监控和日志

### 访问监控面板
- **Grafana**: http://localhost:3001 (admin/admin)
- **Prometheus**: http://localhost:9090

### 查看日志
```bash
# Docker 日志
docker-compose logs -f app

# 应用日志
tail -f logs/app.log
```

## 🧪 测试

```bash
# 运行所有测试
npm test

# 运行测试并生成覆盖率报告
npm run test:coverage

# 运行端到端测试
npm run test:e2e

# 监听模式运行测试
npm run test:watch
```

## 📝 API 文档

### 认证端点
- `POST /api/auth/signin` - 用户登录
- `POST /api/auth/signup` - 用户注册
- `POST /api/auth/signout` - 用户登出

### 项目端点
- `GET /api/projects` - 获取用户项目列表
- `POST /api/projects` - 创建新项目
- `GET /api/projects/[id]` - 获取项目详情
- `PATCH /api/projects/[id]` - 更新项目
- `DELETE /api/projects/[id]` - 删除项目

### AI 端点
- `POST /api/ai/generate-code` - 生成代码
- `POST /api/ai/analyze-code` - 分析代码
- `POST /api/ai/debug-code` - 调试代码

### 实时协作
- WebSocket 连接: `/socket.io`
- 事件: `code_change`, `cursor_position`, `chat_message`

## 🔧 开发指南

### 项目结构
```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API 路由
│   ├── auth/              # 认证页面
│   ├── dashboard/         # 仪表板
│   └── projects/          # 项目页面
├── components/            # React 组件
│   ├── ui/               # 基础 UI 组件
│   ├── landing/          # 首页组件
│   ├── dashboard/        # 仪表板组件
│   ├── projects/         # 项目组件
│   └── ai/              # AI 相关组件
├── contexts/             # React Context
├── hooks/                # 自定义 Hooks
├── lib/                  # 工具库
├── types/                # TypeScript 类型定义
└── utils/                # 工具函数
```

### 代码规范
- 使用 ESLint 和 Prettier 进行代码格式化
- 遵循 TypeScript 严格模式
- 使用语义化提交信息
- 编写单元测试和集成测试

### 添加新功能
1. 创建功能分支: `git checkout -b feature/new-feature`
2. 实现功能并编写测试
3. 提交代码: `git commit -m "feat: add new feature"`
4. 推送分支: `git push origin feature/new-feature`
5. 创建 Pull Request

## 🔒 安全考虑

### 数据保护
- 所有用户数据通过 SSL 加密传输
- 密码使用 bcrypt 哈希存储
- 敏感数据在数据库中加密存储
- 定期进行安全审计和漏洞扫描

### 访问控制
- 基于角色的访问控制 (RBAC)
- JWT 令牌认证
- API 速率限制
- CORS 配置

## 📈 性能优化

### 前端优化
- Next.js 自动代码分割
- 图片懒加载和优化
- Service Worker 缓存
- CDN 静态资源分发

### 后端优化
- 数据库查询优化
- Redis 缓存策略
- API 响应压缩
- 连接池管理

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🆘 支持和帮助

- 📧 邮箱: support@webforcode.com
- 💬 Discord: [加入我们的社区](https://discord.gg/webforcode)
- 📖 文档: [查看完整文档](https://docs.webforcode.com)
- 🐛 问题反馈: [GitHub Issues](https://github.com/webforcode/platform/issues)

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者和开源社区。

---

**WebForCode** - 让编程变得更加高效和愉悦 🚀