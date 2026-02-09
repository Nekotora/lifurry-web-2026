# 线上热修复指南

本文档说明当前线上环境的两个已知问题及修复方法，**无需重新部署代码**，只需在服务器上修改 Nginx 配置即可。

---

## 问题一：上传图片在弹窗中显示白色，无法应用

### 现象

在管理后台的编辑弹窗（嘉宾/新闻/票务）中：

- 从媒体库选择图片时，所有缩略图显示为白色空白
- 点击图片后无法正常应用到表单

### 原因

部署脚本生成的 Nginx 配置只包含 `listen 80`（HTTP）的 server block。
运行 certbot 配置 HTTPS 后，SSL server block（`listen 443`）中**缺少 `/uploads/` 的 location 规则**。

导致浏览器通过 HTTPS 请求 `/uploads/xxx.jpg` 时，Nginx 没有代理到后端，
而是走了 `try_files $uri /index.html`，返回了 SPA 的 HTML 页面。
浏览器拿到 HTML 内容当作图片渲染 → 失败 → 显示白色。

### 修复方法

SSH 到服务器，编辑 Nginx 配置：

```bash
sudo nano /etc/nginx/sites-available/lifurry.conf
# 或
sudo nano /etc/nginx/conf.d/lifurry.conf
```

找到 **`listen 443 ssl`** 的 server block（front 和 admin 都要改），
确认其中包含以下 `/uploads/` 规则（如果没有，就加上）：

```nginx
# 在每个 listen 443 的 server block 中添加
location /uploads/ {
    alias /var/www/lifurry/server/uploads/;
    expires 30d;
    add_header Cache-Control "public, immutable";
    try_files $uri =404;
}
```

> 使用 `alias` 直接由 Nginx 提供文件服务，不再需要 proxy_pass 到 Express，
> 性能更好且不受 certbot 配置影响。

测试并重载：

```bash
sudo nginx -t && sudo systemctl reload nginx
```

### 验证

在浏览器中直接访问一个已上传的图片 URL，例如：

```
https://www.lifurry.com/uploads/xxxxxx.jpg
```

如果能正常显示图片，说明修复成功。

---

## 问题二：OAuth 登录接口 404

### 现象

访问 `https://www.lifurry.com/api/v0/auth/oauth/authorize` 返回 404。

### 原因

Nginx 把**所有** `/api/` 请求都代理到了本地 3001 端口的 CMS mock server，
但 OAuth 相关路由（`/api/v0/*`）需要代理到外部真实 API 服务 `api.lifurry.com`。
本地 mock server 没有 `/v0/` 的路由，所以返回 404。

路由对应关系：

| 路径前缀 | 应该代理到 | 说明 |
|---------|-----------|------|
| `/api/v0/*` | `https://api.lifurry.com` | OAuth 登录、用户账户 |
| `/api/*`（其余） | `http://127.0.0.1:3001` | CMS 内容管理、文件上传 |

### 修复方法

编辑 Nginx 配置，在**每个 server block**（front + admin，HTTP + HTTPS）中，
在 `location /api/` **之前**添加更具体的 `/api/v0/` 规则：

```nginx
# ====== 新增：外部 API（OAuth、用户账户）======
# 必须放在 location /api/ 之前，Nginx 按最长前缀匹配
location /api/v0/ {
    proxy_pass https://api.lifurry.com/api/v0/;
    proxy_set_header Host $proxy_host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_ssl_server_name on;
}

# ====== 原有：本地 CMS API ======
location /api/ {
    proxy_pass http://127.0.0.1:3001;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

测试并重载：

```bash
sudo nginx -t && sudo systemctl reload nginx
```

### 验证

```bash
curl -I https://www.lifurry.com/api/v0/auth/oauth/authorize
```

应该返回来自 `api.lifurry.com` 的响应（非 404）。

---

## 完整配置参考

修复后，每个 server block 应大致如下（以 front 域名的 HTTPS block 为例）：

```nginx
server {
    listen 443 ssl;
    server_name www.lifurry.com;
    client_max_body_size 20m;

    # SSL 证书（certbot 自动生成）
    ssl_certificate     /etc/letsencrypt/live/www.lifurry.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/www.lifurry.com/privkey.pem;

    root /var/www/lifurry/dist;
    index index.html;

    # 前端 SPA
    location / {
        try_files $uri /index.html;
    }

    # 上传文件（Nginx 直接提供服务）
    location /uploads/ {
        alias /var/www/lifurry/server/uploads/;
        expires 30d;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    # 外部 API（OAuth 登录、用户账户）—— 必须在 /api/ 之前
    location /api/v0/ {
        proxy_pass https://api.lifurry.com/api/v0/;
        proxy_set_header Host $proxy_host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_ssl_server_name on;
    }

    # 本地 CMS API
    location /api/ {
        proxy_pass http://127.0.0.1:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

> admin 域名的 server block 同理，只是 `server_name` 和 `root` 不同。

---

## 后续重新部署

代码已更新 `scripts/deploy.sh`，支持 `API_UPSTREAM` 参数。
下次重新部署时使用：

```bash
sudo \
  DOMAIN_FRONT=www.lifurry.com \
  DOMAIN_ADMIN=admin域名 \
  API_UPSTREAM=https://api.lifurry.com \
  FORCE_ENV=true \
  ./scripts/deploy.sh
```

这样会自动生成包含 `/api/v0/` 代理和 `/uploads/` alias 的 Nginx 配置。
