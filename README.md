# 个人网站 - Express + SQLite 集成示例

这是一个完整的前后端整合项目，使用 `Express` 作为后端服务器，`SQLite` 存储留言数据，前端页面托管于 `public/index.html`。

## 文件结构

- `server.js` - Express 服务器入口
- `public/index.html` - 前端页面
- `public/app.js` - 前端 JavaScript，负责与后端 API 通信
- `data/messages.sqlite` - SQLite 数据库（首次运行时自动生成）
- `package.json` - 项目依赖与启动脚本

## 依赖

- `express`
- `sqlite3`

## 运行项目

在项目根目录下执行：

```powershell
npm install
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

前端页面中的留言板可以保存数据到 SQLite 并展示最新留言记录。
