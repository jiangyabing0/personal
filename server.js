const express = require('express');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const PORT = process.env.PORT || 3000;
const dataDir = path.join(__dirname, 'data');
const dbFile = path.join(dataDir, 'messages.sqlite');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(dbFile, (err) => {
  if (err) {
    console.error('无法打开 SQLite 数据库：', err.message);
    process.exit(1);
  }
  console.log('SQLite 数据库已准备：', dbFile);
});

db.serialize(() => {
  db.run(
    `CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`,
    (err) => {
      if (err) {
        console.error('创建 messages 表时出错：', err.message);
      }
    }
  );
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/messages', (req, res) => {
  db.all(
    'SELECT id, name, email, message, created_at FROM messages ORDER BY id DESC LIMIT 20',
    (err, rows) => {
      if (err) {
        console.error('查询留言出错：', err.message);
        return res.status(500).json({ error: '无法读取留言' });
      }
      res.json(rows);
    }
  );
});

app.post('/api/messages', (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: '姓名、邮箱和留言内容不能为空。' });
  }

  const createdAt = new Date().toISOString();
  db.run(
    'INSERT INTO messages (name, email, message, created_at) VALUES (?, ?, ?, ?)',
    [name, email, message, createdAt],
    function (err) {
      if (err) {
        console.error('插入留言时出错：', err.message);
        return res.status(500).json({ error: '无法保存留言' });
      }

      res.status(201).json({
        id: this.lastID,
        name,
        email,
        message,
        created_at: createdAt,
      });
    }
  );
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
app.delete('/api/messages/:id', checkAdmin, (req, res) => {
  const id = req.params.id;
  db.run('DELETE FROM messages WHERE id = ?', [id], function (err) {
    if (err) {
      console.error('删除留言时出错：', err.message);
      return res.status(500).json({ error: '删除失败' });
    }
    if (this.changes === 0) return res.status(404).json({ error: '未找到留言' });
    res.json({ deletedId: id });
  });
});

// 后台管理页面
app.get('/admin', checkAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// 所有未处理的请求返回前端页面（置后）
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`服务器已启动，访问 http://localhost:${PORT}`);
});
