const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'forum.db');

let db = null;

// 封装 sql.js 为同步风格的接口
function wrapDatabase(sqlDb) {
  return {
    _db: sqlDb,

    run(sql, ...params) {
      // 展平参数（支持数组和多个参数）
      const flatParams = params.flat();
      this._db.run(sql, flatParams);
      const lastId = this._db.exec('SELECT last_insert_rowid() as id');
      const changes = this._db.getRowsModified();
      this._save();
      return {
        changes,
        lastInsertRowid: lastId.length > 0 ? lastId[0].values[0][0] : 0
      };
    },

    get(sql, ...params) {
      const flatParams = params.flat();
      const stmt = this._db.prepare(sql);
      if (flatParams.length > 0) stmt.bind(flatParams);
      let row = null;
      if (stmt.step()) {
        row = stmt.getAsObject();
      }
      stmt.free();
      return row;
    },

    all(sql, ...params) {
      const flatParams = params.flat();
      const stmt = this._db.prepare(sql);
      if (flatParams.length > 0) stmt.bind(flatParams);
      const rows = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject());
      }
      stmt.free();
      return rows;
    },

    exec(sql) {
      this._db.exec(sql);
      this._save();
    },

    _save() {
      try {
        const data = this._db.export();
        const buffer = Buffer.from(data);
        fs.writeFileSync(DB_PATH, buffer);
      } catch (err) {
        console.error('保存数据库失败:', err.message);
      }
    }
  };
}

// 初始化数据库
async function initDatabase() {
  const SQL = await initSqlJs();

  // 尝试从文件加载
  if (fs.existsSync(DB_PATH)) {
    try {
      const fileBuffer = fs.readFileSync(DB_PATH);
      db = wrapDatabase(new SQL.Database(fileBuffer));
      console.log('✓ 数据库已加载');
    } catch (err) {
      console.log('⚠ 数据库文件损坏，创建新数据库');
      db = wrapDatabase(new SQL.Database());
    }
  } else {
    db = wrapDatabase(new SQL.Database());
    console.log('✓ 新数据库已创建');
  }

  // 启用外键约束
  db._db.run('PRAGMA foreign_keys = ON');

  // 创建数据表
  db._db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT DEFAULT 'user' CHECK(role IN ('user','admin')),
      avatar TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db._db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      description TEXT DEFAULT '',
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db._db.run(`
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      category_id INTEGER,
      view_count INTEGER DEFAULT 0,
      is_pinned INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    )
  `);

  db._db.run(`
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      content TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      post_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
    )
  `);

  db._db.run(`
    CREATE TABLE IF NOT EXISTS likes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      post_id INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, post_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
    )
  `);

  db._save();

  // 初始化默认数据
  initData();

  return db;
}

// 初始化默认分类和管理员账号
function initData() {
  const bcrypt = require('bcryptjs');

  const adminCount = db.get('SELECT COUNT(*) as count FROM users WHERE role = ?', 'admin');
  if (adminCount.count === 0) {
    const hash = bcrypt.hashSync('admin123', 10);
    db.run('INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, ?)', 'admin', hash, 'admin@forum.local', 'admin');
    console.log('✓ 默认管理员账号已创建: admin / admin123');
  }

  const catCount = db.get('SELECT COUNT(*) as count FROM categories');
  if (catCount.count === 0) {
    const cats = [
      ['技术讨论', '编程、前端、后端等技术话题'],
      ['生活杂谈', '日常生活、兴趣爱好分享'],
      ['资源分享', '学习资源、工具推荐'],
      ['站务公告', '论坛公告、规则、反馈']
    ];
    cats.forEach((c, i) => {
      db.run('INSERT INTO categories (name, description, sort_order) VALUES (?, ?, ?)', c[0], c[1], i);
    });
    console.log('✓ 默认分类已创建');
  }
}

// 获取数据库实例（确保已初始化）
function getDb() {
  if (!db) {
    throw new Error('数据库尚未初始化，请先调用 initDatabase()');
  }
  return db;
}

module.exports = { initDatabase, getDb };
