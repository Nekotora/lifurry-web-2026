# Lifurry 项目

一个活动展示网站，包含前端和后端 Mock Server。

## 给小伙伴的快速使用

```bash
# 1) 安装依赖（根目录 + 后端）
npm install
cd server
npm install
cd ..

# 2) 启动后端
cd server
npm run dev
cd ..

# 3) 启动前端
npm run dev

# 4) 可选：启动管理后台
npm run dev:admin
```

- 前端: http://localhost:3000
- 管理后台: http://localhost:7001
- 后端: http://localhost:3001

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
前端将在 http://localhost:3000 启动

### 4. 访问项目

打开浏览器访问 http://localhost:3000

---

## 部署到服务器（示例流程）

适合反向代理场景：前端与管理后台为静态站点，后端为 Node 服务。

### 1. 准备环境变量（构建时生效）

在项目根目录创建 `.env.production`（或覆盖 `.env.local`）：

```env
VITE_API_URL=https://api.example.com/api
VITE_ADMIN_URL=https://admin.example.com
VITE_FRONT_URL=https://www.example.com
VITE_ADMIN_ALLOW_REMOTE=true
```

说明：
- `VITE_API_URL` 会被前端与后台调用，用于请求后端接口
- `VITE_ADMIN_URL` 用于前台“管理后台”入口跳转
- `VITE_FRONT_URL` 用于后台“返回前台”跳转

### 2. 构建前端与后台静态资源

```bash
npm install
npm run build
npm run build:admin
```

构建产物：
- 前端：`dist/`
- 管理后台：`dist-admin/`

### 3. 部署后端服务

```bash
cd server
npm install
npm run start
```

默认端口为 `3001`，可通过环境变量 `PORT` 修改。

### 4. 反向代理配置示例（Nginx）

```nginx
server {
  listen 80;
  server_name www.example.com;

  location / {
    root /var/www/lifurry/dist;
    try_files $uri /index.html;
  }

  location /api/ {
    proxy_pass http://127.0.0.1:3001;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
  }

  location /uploads/ {
    proxy_pass http://127.0.0.1:3001;
  }
}

server {
  listen 80;
  server_name admin.example.com;

  location / {
    root /var/www/lifurry/dist-admin;
    try_files $uri /index.html;
  }
}
```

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

### 本地后台访问

默认允许远程访问后台。如需仅限本机访问，可设置：

```env
VITE_ADMIN_ALLOW_REMOTE=false
```

### 外部登录/注册（推荐）

默认登录/注册会跳转到外部认证页面。你可以按需配置登录与注册地址：

```env
VITE_AUTH_MODE=external
VITE_AUTH_LOGIN_URL=https://your-auth.example.com/login?redirect={returnUrl}
VITE_AUTH_REGISTER_URL=https://your-auth.example.com/register?redirect={returnUrl}
VITE_AUTH_RETURN_URL=http://localhost:3000
VITE_AUTH_RETURN_PARAM=returnUrl
```

说明：
- `VITE_AUTH_MODE` 可选 `external` / `internal` / `disabled`
- `{returnUrl}` 会自动替换为返回地址（也支持使用 `VITE_AUTH_RETURN_PARAM` 追加参数）

## 技术栈

- **前端**: React 19 + TypeScript + Vite 6
- **样式**: TailwindCSS 4
- **动画**: Framer Motion
- **后端**: Express.js (Mock Server)


## ????????

???Nginx + systemd????????????????? Node ???

?????
- Node.js 18+
- Nginx
- systemd

?????
```bash
sudo   DOMAIN_FRONT=www.example.com   DOMAIN_ADMIN=admin.example.com   SERVICE_USER=www-data   API_PORT=3001   ADMIN_ALLOW_REMOTE=false   ./scripts/deploy.sh
```

???
- ???????? `${TARGET_ROOT:-/var/www/lifurry}` ? `dist/` ? `dist-admin/`
- ???????? `$TARGET_ROOT/server`?systemd `WorkingDirectory` ?????
- `db.json` ? `uploads/` ?????????? `server/db.json` ??
- ??????????`TARGET_ROOT` `SERVICE_NAME` `ENV_FILE` `NODE_BIN` `NPM_BIN` `FORCE_ENV`

?????
```bash
systemctl status lifurry
journalctl -u lifurry -f
nginx -t
```
