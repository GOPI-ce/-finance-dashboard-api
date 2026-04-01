const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../finance.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    db.run('PRAGMA foreign_keys = ON');
    initializeDatabase();
  }
});

// Helper function to run database queries with promise
const dbRun = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) {
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });
};

const dbGet = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });
};

const dbAll = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows || []);
      }
    });
  });
};

const initializeDatabase = () => {
  // Create roles table
  db.run(`
    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      description TEXT,
      permissions TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role_id INTEGER NOT NULL,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (role_id) REFERENCES roles(id)
    )
  `);

  // Create financial_records table
  db.run(`
    CREATE TABLE IF NOT EXISTS financial_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      amount DECIMAL(15, 2) NOT NULL,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      date DATE NOT NULL,
      description TEXT,
      is_deleted INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Create initial roles
  setTimeout(() => {
    db.get('SELECT COUNT(*) as count FROM roles', (err, row) => {
      if (!err && row.count === 0) {
        const roles = [
          {
            name: 'admin',
            description: 'Full access to all features',
            permissions: JSON.stringify(['create_records', 'read_records', 'update_records', 'delete_records', 'manage_users', 'view_analytics'])
          },
          {
            name: 'analyst',
            description: 'Can view records and access insights',
            permissions: JSON.stringify(['read_records', 'view_analytics'])
          },
          {
            name: 'viewer',
            description: 'Can only view dashboard data',
            permissions: JSON.stringify(['view_analytics'])
          }
        ];

        roles.forEach(role => {
          db.run(
            'INSERT INTO roles (name, description, permissions) VALUES (?, ?, ?)',
            [role.name, role.description, role.permissions]
          );
        });

        console.log('Initial roles created');
      }
    });
  }, 1000);
};

module.exports = {
  db,
  dbRun,
  dbGet,
  dbAll
};
