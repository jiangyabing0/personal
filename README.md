# 个人网站 - Express + PostgreSQL 集成示例

这是一个完整的前后端整合项目，使用 `Express` 作为后端服务器，`PostgreSQL` 存储留言数据，前端页面托管于 `public/index.html`。

## 文件结构

- `server.js` - Express 服务器入口
- `public/index.html` - 前端页面
- `public/app.js` - 前端 JavaScript，负责与后端 API 通信
- 使用 PostgreSQL 数据库，连接通过环境变量 `DATABASE_URL` 配置（示例：`postgres://user:pass@localhost:5432/personal_db`）
- `package.json` - 项目依赖与启动脚本

## 依赖

- `express`
- `pg`

## 运行项目

在项目根目录下执行：

```powershell
npm install
# 设置 PostgreSQL 连接，例如（PowerShell）:
$env:DATABASE_URL = "postgres://<user>:<pass>@<host>:5432/personal_db"
npm start
```

然后打开浏览器访问：

```text
http://localhost:3000
```

## 功能说明

- `GET /api/messages` - 获取最新留言
- `POST /api/messages` - 创建新留言
- `GET /api/health` - 健康检查接口

前端页面中的留言板现在保存数据到 PostgreSQL 并展示最新留言记录。
