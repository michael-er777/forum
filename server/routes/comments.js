const express = require('express');
const router = express.Router();
const { getDb } = require('../db');
const { authenticate } = require('../middleware/auth');

// 获取帖子的评论
router.get('/post/:postId', (req, res) => {
  try {
    const db = getDb();
    const { postId } = req.params;
    const comments = db.all(`
      SELECT c.*, u.username, u.avatar
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.post_id = ?
      ORDER BY c.created_at ASC
    `, postId);
    res.json({ comments });
  } catch (err) {
    res.status(500).json({ message: '获取评论失败: ' + err.message });
  }
});

// 创建评论
router.post('/post/:postId', authenticate, (req, res) => {
  try {
    const db = getDb();
    const { postId } = req.params;
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: '评论内容不能为空' });
    }

    const post = db.get('SELECT id FROM posts WHERE id = ?', postId);
    if (!post) {
      return res.status(404).json({ message: '帖子不存在' });
    }

    const result = db.run(
      'INSERT INTO comments (content, user_id, post_id) VALUES (?, ?, ?)',
      content, req.user.id, postId
    );

    const comment = db.get(`
      SELECT c.*, u.username, u.avatar
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `, result.lastInsertRowid);

    res.json({ comment });
  } catch (err) {
    res.status(500).json({ message: '评论失败: ' + err.message });
  }
});

// 删除评论
router.delete('/:id', authenticate, (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const comment = db.get('SELECT * FROM comments WHERE id = ?', id);

    if (!comment) {
      return res.status(404).json({ message: '评论不存在' });
    }
    if (comment.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: '无权删除此评论' });
    }

    db.run('DELETE FROM comments WHERE id = ?', id);
    res.json({ message: '评论已删除' });
  } catch (err) {
    res.status(500).json({ message: '删除评论失败: ' + err.message });
  }
});

module.exports = router;
