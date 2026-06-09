const express = require('express');
const router = express.Router();
const { getDb } = require('../db');
const { authenticate, requireAdmin } = require('../middleware/auth');

// 获取所有分类
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const categories = db.all(`
      SELECT c.*, (SELECT COUNT(*) FROM posts WHERE category_id = c.id) as post_count
      FROM categories c
      ORDER BY c.sort_order
    `);
    res.json({ categories });
  } catch (err) {
    res.status(500).json({ message: '获取分类失败' });
  }
});

// 创建分类（管理员）
router.post('/', authenticate, requireAdmin, (req, res) => {
  try {
    const db = getDb();
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: '分类名称不能为空' });
    }

    const existing = db.get('SELECT id FROM categories WHERE name = ?', name);
    if (existing) {
      return res.status(400).json({ message: '分类名称已存在' });
    }

    const maxOrder = db.get('SELECT MAX(sort_order) as max_order FROM categories');
    const result = db.run(
      'INSERT INTO categories (name, description, sort_order) VALUES (?, ?, ?)',
      name, description || '', (maxOrder.max_order || 0) + 1
    );

    const category = db.get('SELECT * FROM categories WHERE id = ?', result.lastInsertRowid);
    res.json({ category });
  } catch (err) {
    res.status(500).json({ message: '创建分类失败: ' + err.message });
  }
});

// 更新分类（管理员）
router.put('/:id', authenticate, requireAdmin, (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const { name, description } = req.body;

    const category = db.get('SELECT * FROM categories WHERE id = ?', id);
    if (!category) {
      return res.status(404).json({ message: '分类不存在' });
    }

    db.run(
      'UPDATE categories SET name = ?, description = ? WHERE id = ?',
      name || category.name, description || category.description, id
    );

    const updated = db.get('SELECT * FROM categories WHERE id = ?', id);
    res.json({ category: updated });
  } catch (err) {
    res.status(500).json({ message: '更新分类失败: ' + err.message });
  }
});

// 删除分类（管理员）
router.delete('/:id', authenticate, requireAdmin, (req, res) => {
  try {
    const db = getDb();
    const { id } = req.params;
    const category = db.get('SELECT * FROM categories WHERE id = ?', id);
    if (!category) {
      return res.status(404).json({ message: '分类不存在' });
    }

    // 将该分类下的帖子设为无分类
    db.run('UPDATE posts SET category_id = NULL WHERE category_id = ?', id);
    db.run('DELETE FROM categories WHERE id = ?', id);
    res.json({ message: '分类已删除' });
  } catch (err) {
    res.status(500).json({ message: '删除分类失败: ' + err.message });
  }
});

module.exports = router;
