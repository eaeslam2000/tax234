import React from 'react';
import { X, Download, Terminal, Copy, Check, FileCode, Folder, ShieldCheck, Sparkles } from 'lucide-react';

interface ElectronKitModalProps {
  isOpen: boolean;
  onClose: () => void;
  darkMode: boolean;
}

export const ElectronKitModal: React.FC<ElectronKitModalProps> = ({
  isOpen,
  onClose,
  darkMode
}) => {
  const [copiedFile, setCopiedFile] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<'main' | 'db' | 'pkg' | 'guide'>('main');

  if (!isOpen) return null;

  const codeSnippets = {
    main: `/**
 * electron/main.js - Electron Desktop Main Process
 * نظام الأرشيف الإلكتروني وإدارة الملفات
 */
const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const ArchiveDatabase = require('./database');

let mainWindow;
let archiveDB;

const USER_STORAGE_DIR = path.join(app.getPath('userData'), 'LocalArchiveStorage');
if (!fs.existsSync(USER_STORAGE_DIR)) {
  fs.mkdirSync(USER_STORAGE_DIR, { recursive: true });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 850,
    title: 'نظام الأرشيف الإلكتروني وإدارة الملفات',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  const startUrl = process.env.ELECTRON_START_URL || \`file://\${path.join(__dirname, '../dist/index.html')}\`;
  mainWindow.loadURL(startUrl);
}

app.whenReady().then(async () => {
  const dbPath = path.join(app.getPath('userData'), 'archive.sqlite');
  archiveDB = new ArchiveDatabase(dbPath);
  await archiveDB.init();
  createWindow();
});`,

    db: `/**
 * electron/database.js - SQLite Offline Database
 */
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

class ArchiveDatabase {
  constructor(dbPath) {
    this.dbPath = dbPath;
    this.db = null;
  }

  init() {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) return reject(err);
        this.createTables().then(resolve).catch(reject);
      });
    });
  }

  createTables() {
    return new Promise((resolve) => {
      this.db.serialize(() => {
        this.db.run(\`
          CREATE TABLE IF NOT EXISTS files (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            path TEXT NOT NULL,
            size INTEGER NOT NULL,
            category TEXT NOT NULL,
            folder_id TEXT NULL,
            is_trash INTEGER DEFAULT 0,
            upload_date TEXT NOT NULL
          )
        \`, resolve);
      });
    });
  }
}
module.exports = ArchiveDatabase;`,

    pkg: `{
  "name": "arabic-archive-system",
  "version": "1.0.0",
  "main": "main.js",
  "scripts": {
    "start": "electron .",
    "build": "electron-builder --win nsis"
  },
  "dependencies": {
    "sqlite3": "^5.1.7"
  },
  "devDependencies": {
    "electron": "^29.1.0",
    "electron-builder": "^24.13.3"
  },
  "build": {
    "appId": "com.archive.app",
    "productName": "نظام الأرشيف الإلكتروني",
    "win": {
      "target": ["nsis", "portable"],
      "icon": "assets/icon.ico"
    }
  }
}`
  };

  const handleCopy = (key: 'main' | 'db' | 'pkg') => {
    navigator.clipboard.writeText(codeSnippets[key]);
    setCopiedFile(key);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className={`relative w-full max-w-3xl max-h-[90vh] rounded-2xl border shadow-2xl flex flex-col overflow-hidden ${
        darkMode ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold flex items-center gap-2">
                حزمة تجميع برنامج سطح المكتب (Windows .exe)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                هيكل المشروع البرمجي للـ Electron والـ SQLite الجاهز للإنشاء بالكامل
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection Bar */}
        <div className="p-3 bg-slate-950/40 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('main')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors ${
              activeTab === 'main' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" /> main.js (Electron Main)
          </button>

          <button
            onClick={() => setActiveTab('db')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors ${
              activeTab === 'db' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" /> database.js (SQLite DB)
          </button>

          <button
            onClick={() => setActiveTab('pkg')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors ${
              activeTab === 'pkg' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" /> package.json (builder)
          </button>

          <button
            onClick={() => setActiveTab('guide')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors ${
              activeTab === 'guide' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> دليل الخطوات للـ setup.exe
          </button>
        </div>

        {/* Code View Body */}
        <div className="flex-1 overflow-auto p-4 bg-slate-950 text-slate-200 font-mono text-xs leading-relaxed dir-ltr">
          {activeTab !== 'guide' ? (
            <div className="relative">
              <button
                onClick={() => handleCopy(activeTab)}
                className="absolute right-2 top-2 px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-sans font-bold flex items-center gap-1"
              >
                {copiedFile === activeTab ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedFile === activeTab ? 'تم النسخ' : 'نسخ الكود'}</span>
              </button>
              <pre className="p-4 rounded-xl bg-slate-900 border border-slate-800 whitespace-pre-wrap overflow-x-auto">
                {codeSnippets[activeTab]}
              </pre>
            </div>
          ) : (
            <div className="font-sans text-right dir-rtl space-y-4 p-2 text-sm text-slate-300">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" /> خطوات بناء وتثبيت ملف setup.exe الخاص ببرنامجك:
              </h3>
              
              <ol className="list-decimal list-inside space-y-2 text-xs leading-loose text-slate-300">
                <li>قم بتنزيل وبناء ملفات المشروع عبر تنفيذ: <code className="bg-slate-800 px-2 py-1 rounded font-mono text-emerald-400">npm run build</code></li>
                <li>انتقل داخل مجلد <code className="bg-slate-800 px-2 py-1 rounded font-mono text-blue-400">electron/</code> وثبّت الحزم التنفيذية: <code className="bg-slate-800 px-2 py-1 rounded font-mono text-emerald-400">npm install</code></li>
                <li>لتجميع وتطبيق الحزم التنفيذية لنظام Windows قم بتشغيل: <code className="bg-slate-800 px-2 py-1 rounded font-mono text-emerald-400">npm run build</code></li>
                <li>ستجد ملف التثبيت المكتمل جاهزاً في المسار: <code className="bg-slate-800 px-2 py-1 rounded font-mono text-amber-400">electron/dist_installer/نظام الأرشيف الإلكتروني Setup.exe</code></li>
              </ol>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-900 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg"
          >
            إغلاق
          </button>
        </div>

      </div>
    </div>
  );
};
