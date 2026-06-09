# 💬 简易论坛 (Simple Forum)

一个基于 **Vue 3 + Express + SQLite** 的全栈论坛系统，支持用户注册登录、发帖、评论、分类、搜索、点赞、管理员后台等功能。

## ✨ 功能特性

### 👤 用户系统
- 用户注册/登录（JWT 认证）
- 个人中心（查看/编辑资料、修改密码）
- 角色系统：普通用户 & 管理员

### 📝 帖子功能
- 发布帖子（支持 HTML 富文本编辑）
- 帖子分类（技术讨论、生活杂谈、资源分享、站务公告）
- 帖子搜索（标题 + 内容全文搜索）
- 帖子排序（最新发布 / 最多浏览）
- 帖子置顶（管理员）
- 帖子点赞/取消点赞
- 浏览计数

### 💬 评论功能
- 帖子评论
- 删除评论（作者本人或管理员）

### ⚙️ 管理后台
- 仪表盘统计（用户数、帖子数、评论数、点赞数、今日新增）
- 用户管理（查看列表、修改角色、删除用户）
- 分类管理（增删改查）
- 帖子管理（查看列表、置顶、删除）

## 🛠️ 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Vue 3 (Composition API) + Vue Router 4 + Pinia + Axios + Vite |
| 后端 | Node.js + Express 4 |
| 数据库 | SQLite (sql.js 纯 JS 实现，无需安装) |
| 认证 | JWT (jsonwebtoken) + bcryptjs 密码加密 |

## 📊 数据库设计

### 5 张核心数据表

| 表名 | 说明 | 主要字段 |
|------|------|----------|
| `users` | 用户表 | id, username, password, email, role(admin/user), avatar, bio, created_at |
| `categories` | 分类表 | id, name, description, sort_order, created_at |
| `posts` | 帖子表 | id, title, content, user_id(FK), category_id(FK), view_count, is_pinned, created_at, updated_at |
| `comments` | 评论表 | id, content, user_id(FK), post_id(FK), created_at |
| `likes` | 点赞表 | id, user_id(FK), post_id(FK), created_at (UNIQUE: user_id+post_id) |

### 表关系
```
users ──1:N──> posts
users ──1:N──> comments
users ──1:N──> likes
categories ──1:N──> posts
posts ──1:N──> comments
posts ──1:N──> likes
```

## 📁 项目结构

```
forum/
├── server/                 # 后端
│   ├── index.js           # 服务入口
│   ├── db.js              # 数据库初始化 & 封装
│   ├── middleware/
│   │   └── auth.js        # JWT 认证中间件
│   └── routes/
│       ├── auth.js        # 注册/登录/个人资料
│       ├── posts.js       # 帖子 CRUD + 点赞
│       ├── comments.js    # 评论 CRUD
│       ├── categories.js  # 分类 CRUD
│       └── admin.js       # 管理后台 API
├── client/                 # 前端
│   ├── src/
│   │   ├── main.js        # Vue 入口
│   │   ├── App.vue        # 根组件
│   │   ├── style.css      # 全局样式
│   │   ├── router/index.js  # 路由配置 (8个页面)
│   │   ├── stores/auth.js   # Pinia 状态管理
│   │   ├── api/index.js     # Axios 封装
│   │   ├── views/         # 页面组件 (8个)
│   │   │   ├── Home.vue       # 首页（帖子列表+分类+搜索）
│   │   │   ├── Login.vue      # 登录
│   │   │   ├── Register.vue   # 注册
│   │   │   ├── PostDetail.vue # 帖子详情+评论
│   │   │   ├── CreatePost.vue # 发帖
│   │   │   ├── EditPost.vue   # 编辑帖子
│   │   │   ├── Profile.vue    # 个人中心
│   │   │   ├── Admin.vue      # 管理后台
│   │   │   └── NotFound.vue   # 404
│   │   └── components/    # 通用组件
│   │       ├── Navbar.vue     # 导航栏
│   │       ├── PostCard.vue   # 帖子卡片
│   │       ├── CommentItem.vue # 评论项
│   │       └── Pagination.vue # 分页
│   └── vite.config.js
└── README.md
```

## 🚀 快速开始

### 环境要求
- Node.js >= 18

### 安装依赖

```bash
# 安装后端依赖
cd server
npm install

# 安装前端依赖
cd ../client
npm install
```

### 启动开发环境

```bash
# 终端 1: 启动后端 (端口 3000)
cd server
npm run dev

# 终端 2: 启动前端 (端口 5173)
cd client
npm run dev
```

然后访问 **http://localhost:5173**

### 生产部署

```bash
# 构建前端
cd client
npm run build

# 启动服务（后端同时托管前端静态文件）
cd ../server
npm start
```

访问 **http://localhost:3000**

## 🔑 默认账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | admin123 |

> 首次启动时自动创建，可通过管理后台添加更多管理员。

## 📡 API 接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | `/api/auth/register` | 注册 | - |
| POST | `/api/auth/login` | 登录 | - |
| GET | `/api/auth/me` | 获取当前用户 | ✓ |
| PUT | `/api/auth/profile` | 更新个人资料 | ✓ |
| PUT | `/api/auth/password` | 修改密码 | ✓ |
| GET | `/api/posts` | 帖子列表(分页/搜索/分类) | - |
| GET | `/api/posts/:id` | 帖子详情 | - |
| POST | `/api/posts` | 发布帖子 | ✓ |
| PUT | `/api/posts/:id` | 编辑帖子 | ✓ |
| DELETE | `/api/posts/:id` | 删除帖子 | ✓ |
| POST | `/api/posts/:id/like` | 点赞/取消 | ✓ |
| GET | `/api/comments/post/:postId` | 获取评论 | - |
| POST | `/api/comments/post/:postId` | 发表评论 | ✓ |
| DELETE | `/api/comments/:id` | 删除评论 | ✓ |
| GET | `/api/categories` | 分类列表 | - |
| POST | `/api/categories` | 添加分类 | Admin |
| PUT | `/api/categories/:id` | 编辑分类 | Admin |
| DELETE | `/api/categories/:id` | 删除分类 | Admin |
| GET | `/api/admin/stats` | 统计数据 | Admin |
| GET | `/api/admin/users` | 用户列表 | Admin |
| PUT | `/api/admin/users/:id` | 修改用户角色 | Admin |
| DELETE | `/api/admin/users/:id` | 删除用户 | Admin |
| GET | `/api/admin/posts` | 帖子管理列表 | Admin |
| PUT | `/api/admin/posts/:id/pin` | 置顶/取消 | Admin |
| GET | `/api/search?q=` | 搜索帖子 | - |

## 📝 页面路由

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | 首页 | 帖子列表、分类筛选、排序、搜索 |
| `/login` | 登录 | 用户登录 |
| `/register` | 注册 | 新用户注册 |
| `/post/create` | 发帖 | 创建新帖子（需登录） |
| `/post/:id` | 帖子详情 | 帖子内容、评论区、点赞 |
| `/post/:id/edit` | 编辑帖子 | 修改帖子（作者/管理员） |
| `/profile/:id?` | 个人中心 | 用户信息、历史帖子 |
| `/admin` | 管理后台 | 仪表盘+用户/分类/帖子管理（管理员） |

## 🎯 功能操作说明

### 增删改查（CRUD）
- **增加**: 注册用户、发布帖子、添加评论、创建分类
- **删除**: 删除帖子、删除评论、删除用户（管理员）、删除分类（管理员）
- **修改**: 编辑帖子、编辑个人资料、修改密码、修改用户角色（管理员）
- **查询**: 帖子列表（分页）、帖子搜索（全文）、分类筛选、用户列表

### 权限控制
- **普通用户**: 浏览帖子、发帖、评论、点赞、管理自己的内容
- **管理员**: 以上全部 + 访问管理后台、管理所有用户/帖子/分类、置顶帖子

---

🤖 Generated with [Claude Code](https://claude.com/claude-code)
