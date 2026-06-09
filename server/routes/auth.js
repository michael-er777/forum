const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { getDb } = require('../db');
const { generateToken, authenticate } = require('../middleware/auth');

// 注册
router.post('/register', (req, res) => {
  try {
    const db = getDb();
    const { username, password, email } = req.body;
    if (!username || !password || !email) {
      return res.status(400).json({ message: '用户名、密码和邮箱为必填项' });
    }
    if (username.length < 2 || username.length > 20) {
      return res.status(400).json({ message: '用户名长度需在2-20个字符之间' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: '密码长度不能少于6位' });
    }

    const existing = db.get('SELECT id FROM users WHERE username = ? OR email = ?', username, email);
    if (existing) {
      return res.status(400).json({ message: '用户名或邮箱已被注册' });
    }

    const hash = bcrypt.hashSync(password, 10);
    const result = db.run('INSERT INTO users (username, password, email) VALUES (?, ?, ?)', username, hash, email);
    const user = db.get('SELECT id, username, email, role, avatar, bio, created_at FROM users WHERE id = ?', result.lastInsertRowid);
    const token = generateToken(user);
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ message: '注册失败: ' + err.message });
  }
});

// 登录
router.post('/login', (req, res) => {
  try {
    const db = getDb();
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码为必填项' });
    }

    const user = db.get('SELECT * FROM users WHERE username = ?', username);
    if (!user) {
      return res.status(400).json({ message: '用户名或密码错误' });
    }

    if (!bcrypt.compareSync(password, user.password)) {
      return res.status(400).json({ message: '用户名或密码错误' });
    }

    const token = generateToken(user);
    const { password: _, ...userInfo } = user;
    res.json({ token, user: userInfo });
  } catch (err) {
    res.status(500).json({ message: '登录失败: ' + err.message });
  }
});

// 获取当前用户信息
router.get('/me', authenticate, (req, res) => {
  try {
    const db = getDb();
    const user = db.get('SELECT id, username, email, role, avatar, bio, created_at FROM users WHERE id = ?', req.user.id);
    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: '获取用户信息失败' });
  }
});

// 更新个人资料
router.put('/profile', authenticate, (req, res) => {
  try {
    const db = getDb();
    const { bio, avatar } = req.body;
    db.run('UPDATE users SET bio = ?, avatar = ? WHERE id = ?', bio || '', avatar || '', req.user.id);
    const user = db.get('SELECT id, username, email, role, avatar, bio, created_at FROM users WHERE id = ?', req.user.id);
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: '更新失败: ' + err.message });
  }
});

// 修改密码
router.put('/password', authenticate, (req, res) => {
  try {
    const db = getDb();
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: '请输入旧密码和新密码' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: '新密码长度不能少于6位' });
    }

    const user = db.get('SELECT * FROM users WHERE id = ?', req.user.id);
    if (!bcrypt.compareSync(oldPassword, user.password)) {
      return res.status(400).json({ message: '旧密码错误' });
    }

    const hash = bcrypt.hashSync(newPassword, 10);
    db.run('UPDATE users SET password = ? WHERE id = ?', hash, req.user.id);
    res.json({ message: '密码修改成功' });
  } catch (err) {
    res.status(500).json({ message: '修改密码失败' });
  }
});

module.exports = router;
