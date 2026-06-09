const express = require('express');
const router = express.Router();
const { getDb } = require('../db');
const { authenticate, optionalAuth } = require('../middleware/auth');

// 获取帖子列表（支持分页、搜索、分类筛选）
router.get('/', optionalAuth, (req, res) => {
  try {
    const db = getDb();
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 10;
    const offset = (page - 1) * pageSize;
    const { category_id, search, sort } = req.query;

    let where = 'WHERE 1=1';
    const params = [];

    if (category_id) {
      where += ' AND p.category_id = ?';
      params.push(category_id);
    }
    if (search) {
      where += ' AND (p.title LIKE ? OR p.content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    let orderBy = 'ORDER BY p.is_pinned DESC, p.created_at DESC';
    if (sort === 'hot') {
      orderBy = 'ORDER BY p.is_pinned DESC, p.view_count DESC';
    } else if (sort === 'latest') {
      orderBy = 'ORDER BY p.is_pinned DESC, p.created_at DESC';
    }

    const { total } = db.get(`SELECT COUNT(*) as total FROM posts p ${where}`, ...params);

    const sql = `
      SELECT p.*, u.username, u.avatar,
        c.name as category_name,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count,
        (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count
      FROM posts p
      JOIN users u ON p.user_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      ${where}
      ${orderBy}
      LIMIT ? OFFSET ?
    `;

    const posts = db.all(sql, ...params, pageSize, offset);

    // 如果用户已登录，标记是否已点赞
    if (req.user) {
      const likedPosts = db.all('SELECT post_id FROM likes WHERE user_id = ?', req.user.id);
      const likedSet = new Set(likedPosts.map(l => l.post_id));
      posts.forEach(p => {
        p.is_liked = likedSet.has(p.id) ? 1 : 0;
      });
    }

    res.json({
      posts,
      pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) }
    });
  } catch (err) {
    res.status(500).json({ message: '获取帖子列表失败: ' + err.message });
  }
});

// 获取单个帖子详情
router.get('/:id', optionalAuth, (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;

    // 增加浏览次数
    db.run('UPDATE posts SET view_count = view_count + 1 WHERE id = ?', id);

    const post = db.get(`
      SELECT p.*, u.username, u.avatar, u.bio,
        c.name as category_name,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count,
        (SELECT COUNT(*) FROM likes WHERE post_id = p.id) as like_count
      FROM posts p
      JOIN users u ON p.user_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `, id);

    if (!post) {
      return res.status(404).json({ message: '帖子不存在' });
    }

    if (req.user) {
      const liked = db.get('SELECT id FROM likes WHERE user_id = ? AND post_id = ?', req.user.id, id);
      post.is_liked = liked ? 1 : 0;
    }

    res.json({ post });
  } catch (err) {
    res.status(500).json({ message: '获取帖子详情失败: ' + err.message });
  }
});

// 创建帖子
router.post('/', authenticate, (req, res) => {
  try {
    const db = getDb();
    const { title, content, category_id } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: '标题和内容为必填项' });
    }
    if (title.length < 2 || title.length > 100) {
      return res.status(400).json({ message: '标题长度需在2-100个字符之间' });
    }

    const result = db.run(
      'INSERT INTO posts (title, content, user_id, category_id) VALUES (?, ?, ?, ?)',
      title, content, req.user.id, category_id || null
    );

    const post = db.get(`
      SELECT p.*, u.username, u.avatar, c.name as category_name
      FROM posts p
      JOIN users u ON p.user_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `, result.lastInsertRowid);

    res.json({ post });
  } catch (err) {
    res.status(500).json({ message: '发帖失败: ' + err.message });
  }
});

// 更新帖子
router.put('/:id', authenticate, (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const post = db.get('SELECT * FROM posts WHERE id = ?', id);

    if (!post) {
      return res.status(404).json({ message: '帖子不存在' });
    }
    if (post.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: '无权修改此帖子' });
    }

    const { title, content, category_id } = req.body;
    db.run(
      'UPDATE posts SET title = ?, content = ?, category_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      title || post.title, content || post.content, category_id || post.category_id, id
    );

    const updated = db.get(`
      SELECT p.*, u.username, u.avatar, c.name as category_name
      FROM posts p
      JOIN users u ON p.user_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `, id);

    res.json({ post: updated });
  } catch (err) {
    res.status(500).json({ message: '更新帖子失败: ' + err.message });
  }
});

// 删除帖子
router.delete('/:id', authenticate, (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const post = db.get('SELECT * FROM posts WHERE id = ?', id);

    if (!post) {
      return res.status(404).json({ message: '帖子不存在' });
    }
    if (post.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: '无权删除此帖子' });
    }

    db.run('DELETE FROM posts WHERE id = ?', id);
    res.json({ message: '帖子已删除' });
  } catch (err) {
    res.status(500).json({ message: '删除帖子失败: ' + err.message });
  }
});

// 点赞/取消点赞
router.post('/:id/like', authenticate, (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const post = db.get('SELECT id FROM posts WHERE id = ?', id);
    if (!post) {
      return res.status(404).json({ message: '帖子不存在' });
    }

    const existing = db.get('SELECT id FROM likes WHERE user_id = ? AND post_id = ?', req.user.id, id);
    if (existing) {
      db.run('DELETE FROM likes WHERE user_id = ? AND post_id = ?', req.user.id, id);
      const { count } = db.get('SELECT COUNT(*) as count FROM likes WHERE post_id = ?', id);
      res.json({ liked: false, like_count: count });
    } else {
      db.run('INSERT INTO likes (user_id, post_id) VALUES (?, ?)', req.user.id, id);
      const { count } = db.get('SELECT COUNT(*) as count FROM likes WHERE post_id = ?', id);
      res.json({ liked: true, like_count: count });
    }
  } catch (err) {
    res.status(500).json({ message: '操作失败: ' + err.message });
  }
});

module.exports = router;
