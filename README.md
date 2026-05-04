# Paws & Home - 宠物领养平台

一个现代化的宠物领养平台，帮助流浪动物找到温暖的家。

## 功能特点

- 宠物浏览与搜索
- 用户注册与登录
- 领养申请管理
- 收藏喜欢的宠物
- 管理员后台

## 技术栈

- **前端**: React + Vite + Tailwind CSS
- **后端**: Supabase (PostgreSQL + Auth + Storage)
- **部署**: Vercel

## 快速开始

### 1. 克隆项目

```bash
git clone https://github.com/你的用户名/pet-adoption.git
cd pet-adoption
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 为 `.env`，填入你的 Supabase 配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：
```
VITE_SUPABASE_URL=你的Supabase项目URL
VITE_SUPABASE_ANON_KEY=你的Supabase匿名密钥
```

### 4. 初始化数据库

在 Supabase SQL Editor 中执行 `supabase_migration.sql` 文件内容。

### 5. 启动开发服务器

```bash
npm run dev
```

## 部署到 Vercel

### 方式一：通过 Vercel 网站（推荐）

1. 将代码推送到 GitHub
2. 访问 [vercel.com](https://vercel.com)
3. 点击 "New Project"
4. 导入你的 GitHub 仓库
5. 在 Environment Variables 中添加：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
6. 点击 Deploy

### 方式二：通过命令行

```bash
npm i -g vercel
vercel
```

## 项目结构

```
pet-adoption/
├── public/          # 静态资源
├── src/
│   ├── components/  # 组件
│   ├── contexts/    # Context
│   ├── lib/         # 工具函数
│   └── pages/       # 页面
├── .env.example     # 环境变量示例
└── supabase_migration.sql  # 数据库迁移
```

## Supabase 配置

1. 创建 [Supabase](https://supabase.com) 账号
2. 创建新项目
3. 在 SQL Editor 中执行 `supabase_migration.sql`
4. 获取 URL 和 anon key：Settings → API

## 许可证

MIT
