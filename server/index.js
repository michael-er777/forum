const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDatabase, getDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// 静态文件（生产环境部署前端）
app.use(express.static(path.join(__dirname, '../client/dist')));

// 搜索 API
app.get('/api/search', (req, res) => {
  try {
    const db = getDb();
    const { q } = req.query;
    if (!q) return res.json({ results: [] });

    const posts = db.all(
      `SELECT p.id, p.title, SUBSTR(p.content, 1, 200) as excerpt,
        p.created_at, u.username, c.name as category_name
      FROM posts p
      JOIN users u ON p.user_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.title LIKE ? OR p.content LIKE ?
      ORDER BY p.created_at DESC
      LIMIT 20`,
      `%${q}%`, `%${q}%`
    );
    res.json({ results: posts });
  } catch (err) {
    res.status(500).json({ message: '搜索失败' });
  }
});

// SPA 路由回退（Vue History 模式）
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

// 错误处理
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: '服务器内部错误' });
});

// 启动服务器
async function start() {
  await initDatabase();

  // 延迟加载路由（确保数据库已初始化）
  const authRoutes = require('./routes/auth');
  const postRoutes = require('./routes/posts');
  const commentRoutes = require('./routes/comments');
  const categoryRoutes = require('./routes/categories');
  const adminRoutes = require('./routes/admin');

  app.use('/api/auth', authRoutes);
  app.use('/api/posts', postRoutes);
  app.use('/api/comments', commentRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/admin', adminRoutes);

  app.listen(PORT, () => {
    console.log(`🚀 论坛服务已启动: http://localhost:${PORT}`);
    console.log(`📋 默认管理员账号: admin / admin123`);
  });
}

start().catch(err => {
  console.error('启动失败:', err);
  process.exit(1);
});
