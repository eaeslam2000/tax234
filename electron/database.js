/**
 * database.js - SQLite Database Initialization & Helper API
 * نظام الأرشيف الإلكتروني وإدارة الملفات - قاعدة البيانات المحلية
 */

let sqlite3;
try {
  sqlite3 = require('sqlite3').verbose();
} catch (e) {
  console.warn('sqlite3 native module not available, fallback to JSON persistence:', e.message);
  sqlite3 = null;
}

const path = require('path');
const fs = require('fs');

class ArchiveDatabase {
  constructor(dbPath) {
    this.dbPath = dbPath || path.join(process.cwd(), 'archive_database.sqlite');
    this.jsonPath = this.dbPath.replace(/\.sqlite$/, '.json');
    this.db = null;
    this.isJsonFallback = !sqlite3;
    this.jsonData = { folders: [], files: [] };
  }

  init() {
    return new Promise((resolve) => {
      if (!sqlite3) {
        this.isJsonFallback = true;
        this.initJsonDatabase();
        return resolve(true);
      }

      try {
        this.db = new sqlite3.Database(this.dbPath, (err) => {
          if (err) {
            console.warn('فشل الاتصال بـ SQLite، سيتم استخدام التخزين المحلي JSON:', err.message);
            this.isJsonFallback = true;
            this.initJsonDatabase();
            return resolve(true);
          }
          console.log('تم الاتصال بقاعدة بيانات SQLite بنجاح:', this.dbPath);
          this.createTables()
            .then(() => resolve(true))
            .catch((tableErr) => {
              console.warn('فشل إنشاء الجداول، التحويل إلى JSON:', tableErr.message);
              this.isJsonFallback = true;
              this.initJsonDatabase();
              resolve(true);
            });
        });
      } catch (err) {
        console.warn('خطأ أثناء تهيئة SQLite:', err.message);
        this.isJsonFallback = true;
        this.initJsonDatabase();
        resolve(true);
      }
    });
  }

  initJsonDatabase() {
    if (fs.existsSync(this.jsonPath)) {
      try {
        const raw = fs.readFileSync(this.jsonPath, 'utf8');
        this.jsonData = JSON.parse(raw);
      } catch (e) {
        this.jsonData = { folders: [], files: [] };
      }
    } else {
      const now = new Date().toISOString();
      this.jsonData = {
        folders: [
          { id: 'folder-1', name: 'المستندات الرسمية', color: '#3b82f6', icon: 'file-text', parent_id: null, created_at: now },
          { id: 'folder-2', name: 'العقود والاتفاقيات', color: '#10b981', icon: 'briefcase', parent_id: null, created_at: now },
          { id: 'folder-3', name: 'الهويات والشهادات', color: '#f59e0b', icon: 'shield', parent_id: null, created_at: now },
          { id: 'folder-4', name: 'التقارير المالية', color: '#8b5cf6', icon: 'bar-chart', parent_id: null, created_at: now }
        ],
        files: []
      };
      this.saveJsonData();
    }
  }

  saveJsonData() {
    try {
      fs.writeFileSync(this.jsonPath, JSON.stringify(this.jsonData, null, 2), 'utf8');
    } catch (e) {
      console.error('Error saving JSON db:', e);
    }
  }

  createTables() {
    return new Promise((resolve, reject) => {
      this.db.serialize(() => {
        // جدول المجلدات
        this.db.run(`
          CREATE TABLE IF NOT EXISTS folders (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            color TEXT DEFAULT '#3b82f6',
            icon TEXT DEFAULT 'folder',
            parent_id TEXT NULL,
            created_at TEXT NOT NULL
          )
        `);

        // جدول الملفات
        this.db.run(`
          CREATE TABLE IF NOT EXISTS files (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            original_name TEXT NOT NULL,
            path TEXT NOT NULL,
            size INTEGER NOT NULL,
            mime_type TEXT NOT NULL,
            category TEXT NOT NULL,
            folder_id TEXT NULL,
            is_trash INTEGER DEFAULT 0,
            trashed_at TEXT NULL,
            owner_id TEXT DEFAULT 'user-1',
            owner_name TEXT DEFAULT 'محمد أحمد',
            shared_with TEXT DEFAULT '[]',
            upload_date TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            FOREIGN KEY (folder_id) REFERENCES folders(id) ON DELETE SET NULL
          )
        `, (err) => {
          if (err) return reject(err);
          this.seedInitialData().then(resolve).catch(reject);
        });
      });
    });
  }

  seedInitialData() {
    return new Promise((resolve) => {
      this.db.get("SELECT COUNT(*) as count FROM folders", (err, row) => {
        if (err || row.count > 0) return resolve(true);

        const now = new Date().toISOString();
        const stmt = this.db.prepare("INSERT INTO folders (id, name, color, icon, parent_id, created_at) VALUES (?, ?, ?, ?, ?, ?)");
        stmt.run('folder-1', 'المستندات الرسمية', '#3b82f6', 'file-text', null, now);
        stmt.run('folder-2', 'العقود والاتفاقيات', '#10b981', 'briefcase', null, now);
        stmt.run('folder-3', 'الهويات والشهادات', '#f59e0b', 'shield', null, now);
        stmt.run('folder-4', 'التقارير المالية', '#8b5cf6', 'bar-chart', null, now);
        stmt.finalize();

        resolve(true);
      });
    });
  }

  // Get all active files
  getFiles(filters = {}) {
    return new Promise((resolve, reject) => {
      if (this.isJsonFallback) {
        let result = [...this.jsonData.files];
        if (filters.isTrash !== undefined) {
          result = result.filter(f => Boolean(f.isTrash) === Boolean(filters.isTrash));
        }
        if (filters.folderId !== undefined) {
          if (filters.folderId === null || filters.folderId === 'null') {
            result = result.filter(f => !f.folderId);
          } else if (filters.folderId !== 'all') {
            result = result.filter(f => f.folderId === filters.folderId);
          }
        }
        if (filters.category && filters.category !== 'all') {
          result = result.filter(f => f.category === filters.category);
        }
        if (filters.search) {
          const q = filters.search.toLowerCase();
          result = result.filter(f => (f.name && f.name.toLowerCase().includes(q)) || (f.originalName && f.originalName.toLowerCase().includes(q)));
        }
        return resolve(result);
      }

      let sql = `SELECT f.*, fd.name as folder_name FROM files f LEFT JOIN folders fd ON f.folder_id = fd.id WHERE 1=1`;
      const params = [];

      if (filters.isTrash !== undefined) {
        sql += ` AND f.is_trash = ?`;
        params.push(filters.isTrash ? 1 : 0);
      }

      if (filters.folderId !== undefined) {
        if (filters.folderId === null || filters.folderId === 'null') {
          sql += ` AND f.folder_id IS NULL`;
        } else if (filters.folderId !== 'all') {
          sql += ` AND f.folder_id = ?`;
          params.push(filters.folderId);
        }
      }

      if (filters.category && filters.category !== 'all') {
        sql += ` AND f.category = ?`;
        params.push(filters.category);
      }

      if (filters.search) {
        sql += ` AND (f.name LIKE ? OR f.original_name LIKE ?)`;
        params.push(`%${filters.search}%`, `%${filters.search}%`);
      }

      if (filters.sort === 'newest') sql += ` ORDER BY f.upload_date DESC`;
      else if (filters.sort === 'oldest') sql += ` ORDER BY f.upload_date ASC`;
      else if (filters.sort === 'size_desc') sql += ` ORDER BY f.size DESC`;
      else if (filters.sort === 'size_asc') sql += ` ORDER BY f.size ASC`;
      else if (filters.sort === 'name_asc') sql += ` ORDER BY f.name ASC`;
      else sql += ` ORDER BY f.upload_date DESC`;

      this.db.all(sql, params, (err, rows) => {
        if (err) return reject(err);
        const mapped = rows.map(r => ({
          id: r.id,
          name: r.name,
          originalName: r.original_name,
          path: r.path,
          size: r.size,
          mimeType: r.mime_type,
          category: r.category,
          folderId: r.folder_id,
          folderName: r.folder_name || 'المجلد الرئيسي',
          isTrash: Boolean(r.is_trash),
          trashedAt: r.trashed_at,
          ownerId: r.owner_id,
          ownerName: r.owner_name,
          sharedWith: JSON.parse(r.shared_with || '[]'),
          uploadDate: r.upload_date,
          updatedAt: r.updated_at
        }));
        resolve(mapped);
      });
    });
  }

  // Insert File
  addFile(fileData) {
    return new Promise((resolve, reject) => {
      const now = new Date().toISOString();
      const newFile = {
        ...fileData,
        uploadDate: now,
        updatedAt: now,
        isTrash: false,
        ownerId: fileData.ownerId || 'user-1',
        ownerName: fileData.ownerName || 'محمد أحمد',
        sharedWith: fileData.sharedWith || []
      };

      if (this.isJsonFallback) {
        this.jsonData.files.unshift(newFile);
        this.saveJsonData();
        return resolve(newFile);
      }

      const sql = `
        INSERT INTO files (id, name, original_name, path, size, mime_type, category, folder_id, is_trash, owner_id, owner_name, shared_with, upload_date, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      const params = [
        fileData.id,
        fileData.name,
        fileData.originalName,
        fileData.path,
        fileData.size,
        fileData.mimeType,
        fileData.category,
        fileData.folderId || null,
        0,
        fileData.ownerId || 'user-1',
        fileData.ownerName || 'محمد أحمد',
        JSON.stringify(fileData.sharedWith || []),
        now,
        now
      ];

      this.db.run(sql, params, function (err) {
        if (err) return reject(err);
        resolve(newFile);
      });
    });
  }

  // Delete file
  deleteFile(id) {
    return new Promise((resolve, reject) => {
      if (this.isJsonFallback) {
        this.jsonData.files = this.jsonData.files.filter(f => f.id !== id);
        this.saveJsonData();
        return resolve(true);
      }

      this.db.run("DELETE FROM files WHERE id = ?", [id], (err) => {
        if (err) return reject(err);
        resolve(true);
      });
    });
  }

  close() {
    if (this.db) {
      this.db.close();
    }
  }
}

module.exports = ArchiveDatabase;
