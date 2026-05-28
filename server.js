const express = require('express');
const path = require('path');
const fs = require('fs');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 8080;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://localhost:5432/personal_db',
});

async function ensureTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMP NOT NULL
    );
  `);
}

ensureTable()
  .then(() => console.log('PostgreSQL 数据库已准备'))
  .catch((err) => {
    console.error('无法连接 PostgreSQL：', err.message);
    process.exit(1);
  });

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/messages', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, name, email, message, created_at FROM messages ORDER BY id DESC LIMIT 20');
    res.json(result.rows);
  } catch (err) {
    console.error('查询留言出错：', err.message);
    res.status(500).json({ error: '无法读取留言' });
  }
});

app.post('/api/messages', async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: '姓名、邮箱和留言内容不能为空。' });
  }

  const createdAt = new Date().toISOString();
  try {
    const result = await pool.query(
      'INSERT INTO messages (name, email, message, created_at) VALUES ($1, $2, $3, $4) RETURNING id',
      [name, email, message, createdAt]
    );
    res.status(201).json({
      id: result.rows[0].id,
      name,
      email,
      message,
      created_at: createdAt,
    });
  } catch (err) {
    console.error('插入留言时出错：', err.message);
    res.status(500).json({ error: '无法保存留言' });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 简单的 HTTP Basic 验证，用于后台管理页面（密码来源于环境变量 ADMIN_PASSWORD，默认为 'admin'）
function checkAdmin(req, res, next) {
  const auth = req.headers.authorization;
  const expectedPassword = process.env.ADMIN_PASSWORD || 'admin';
  if (!auth) {
    res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
    return res.status(401).send('Authentication required');
  }

  const parts = auth.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Basic') {
    res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
    return res.status(401).send('Authentication required');
  }

  const creds = Buffer.from(parts[1], 'base64').toString('utf8');
  const [username, password] = creds.split(':');
  if (password !== expectedPassword) {
    res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
    return res.status(403).send('Forbidden');
  }

  next();
}

// 管理接口：删除留言
app.delete('/api/messages/:id', checkAdmin, async (req, res) => {
  const id = req.params.id;
  try {
    const result = await pool.query('DELETE FROM messages WHERE id = $1', [id]);
    if (result.rowCount === 0) return res.status(404).json({ error: '未找到留言' });
    res.json({ deletedId: id });
  } catch (err) {
    console.error('删除留言时出错：', err.message);
    res.status(500).json({ error: '删除失败' });
  }
});

// 后台管理页面
app.get('/admin', checkAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// 所有未处理的请求返回前端页面（置后）
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`服务器已启动，访问 http://localhost:${PORT}`);
});
