# Lifurry 项目

一个活动展示网站，包含前端和后端 Mock Server。

## 项目结构

```
lifurry/
├── server/          # 后端 Mock Server (Express)
├── components/      # React 组件
├── views/           # 页面视图
├── services/        # API 服务
└── ...
```

## 快速开始

### 环境要求
- Node.js 18+
- npm 或 yarn

### 1. 安装依赖

```bash
# 前端依赖
npm install

# 后端依赖
cd server
npm install
cd ..
```

### 2. 启动后端

```bash
cd server
npm run dev
```
后端将在 http://localhost:3001 启动

### 3. 启动前端

打开新终端：
```bash
npm run dev
```
前端将在 http://localhost:5173 启动

### 4. 访问项目

打开浏览器访问 http://localhost:5173

---

## 可用脚本

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动前端开发服务器 |
| `npm run build` | 构建生产版本 |
| `npm run preview` | 预览生产构建 |
| `npm run dev:admin` | 启动管理后台开发服务器 |

## 环境变量（可选）

在项目根目录创建 `.env.local` 文件：

```env
VITE_API_URL=http://localhost:3001/api
```

## 技术栈

- **前端**: React 19 + TypeScript + Vite 6
- **样式**: TailwindCSS 4
- **动画**: Framer Motion
- **后端**: Express.js (Mock Server)
