const express = require('express');
const router = express.Router();
const { getDb } = require('../db');
const { authenticate, requireAdmin } = require('../middleware/auth');

// 所有管理路由都需要管理员权限
router.use(authenticate, requireAdmin);

// 获取仪表盘统计数据
router.get('/stats', (req, res) => {
  try {
    const db = getDb();
    const userCount = db.get('SELECT COUNT(*) as count FROM users');
    const postCount = db.get('SELECT COUNT(*) as count FROM posts');
    const commentCount = db.get('SELECT COUNT(*) as count FROM comments');
    const likeCount = db.get('SELECT COUNT(*) as count FROM likes');
    const todayUsers = db.get("SELECT COUNT(*) as count FROM users WHERE date(created_at) = date('now')");
    const todayPosts = db.get("SELECT COUNT(*) as count FROM posts WHERE date(created_at) = date('now')");
    const todayComments = db.get("SELECT COUNT(*) as count FROM comments WHERE date(created_at) = date('now')");

    res.json({
      stats: {
        total_users: userCount.count,
        total_posts: postCount.count,
        total_comments: commentCount.count,
        total_likes: likeCount.count,
        today_users: todayUsers.count,
        today_posts: todayPosts.count,
        today_comments: todayComments.count
      }
    });
  } catch (err) {
    res.status(500).json({ message: '获取统计失败: ' + err.message });
  }
});

// 获取所有用户
router.get('/users', (req, res) => {
  try {
    const db = getDb();
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 100;
    const offset = (page - 1) * pageSize;
    const search = req.query.search || '';

    let where = 'WHERE 1=1';
    const params = [];
    if (search) {
      where += ' AND (username LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const { total } = db.get(`SELECT COUNT(*) as total FROM users ${where}`, ...params);
    const users = db.all(`
      SELECT u.id, u.username, u.email, u.role, u.avatar, u.bio, u.created_at,
        (SELECT COUNT(*) FROM posts WHERE user_id = u.id) as post_count,
        (SELECT COUNT(*) FROM comments WHERE user_id = u.id) as comment_count
      FROM users u ${where}
      ORDER BY u.created_at DESC
      LIMIT ? OFFSET ?
    `, ...params, pageSize, offset);

    res.json({
      users,
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) }
    });
  } catch (err) {
    res.status(500).json({ message: '获取用户列表失败: ' + err.message });
  }
});

// 更新用户角色
router.put('/users/:id', (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: '无效的角色' });
    }

    const user = db.get('SELECT * FROM users WHERE id = ?', id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    db.run('UPDATE users SET role = ? WHERE id = ?', role, id);
    res.json({ message: '用户角色已更新' });
  } catch (err) {
    res.status(500).json({ message: '更新失败: ' + err.message });
  }
});

// 删除用户（管理员）
router.delete('/users/:id', (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const user = db.get('SELECT * FROM users WHERE id = ?', id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    if (user.role === 'admin') {
      const adminCount = db.get('SELECT COUNT(*) as count FROM users WHERE role = ?', 'admin');
      if (adminCount.count <= 1) {
        return res.status(400).json({ message: '不能删除最后一个管理员' });
      }
    }

    db.run('DELETE FROM users WHERE id = ?', id);
    res.json({ message: '用户已删除' });
  } catch (err) {
    res.status(500).json({ message: '删除用户失败: ' + err.message });
  }
});

// 获取所有帖子（管理员视图）
router.get('/posts', (req, res) => {
  try {
    const db = getDb();
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 50;
    const offset = (page - 1) * pageSize;
    const search = req.query.search || '';

    let where = 'WHERE 1=1';
    const params = [];
    if (search) {
      where += ' AND (p.title LIKE ? OR p.content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const { total } = db.get(`SELECT COUNT(*) as total FROM posts p ${where}`, ...params);
    const posts = db.all(`
      SELECT p.*, u.username, c.name as category_name,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count,
        (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count
      FROM posts p
      JOIN users u ON p.user_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      ${where}
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `, ...params, pageSize, offset);

    res.json({ posts, pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) } });
  } catch (err) {
    res.status(500).json({ message: '获取帖子列表失败: ' + err.message });
  }
});

// 置顶/取消置顶帖子
router.put('/posts/:id/pin', (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const post = db.get('SELECT * FROM posts WHERE id = ?', id);
    if (!post) {
      return res.status(404).json({ message: '帖子不存在' });
    }
    const newPin = post.is_pinned ? 0 : 1;
    db.run('UPDATE posts SET is_pinned = ? WHERE id = ?', newPin, id);
    res.json({ message: newPin ? '帖子已置顶' : '已取消置顶', is_pinned: newPin });
  } catch (err) {
    res.status(500).json({ message: '操作失败: ' + err.message });
  }
});

module.exports = router;
