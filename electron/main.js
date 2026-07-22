/**
 * main.js - Electron Main Process
 * نظام الأرشيف الإلكتروني وإدارة الملفات (Desktop App)
 */

const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const ArchiveDatabase = require('./database');

let mainWindow;
let archiveDB;

// Define user storage directory
const USER_STORAGE_DIR = path.join(app.getPath('userData'), 'LocalArchiveStorage');
if (!fs.existsSync(USER_STORAGE_DIR)) {
  fs.mkdirSync(USER_STORAGE_DIR, { recursive: true });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 900,
    minHeight: 600,
    title: 'نظام الأرشيف الإلكتروني وإدارة الملفات',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    }
  });

  // In production load build index.html, in dev load local dev server
  const distIndexPath = path.join(__dirname, '../dist/index.html');
  if (process.env.ELECTRON_START_URL) {
    mainWindow.loadURL(process.env.ELECTRON_START_URL);
  } else if (fs.existsSync(distIndexPath)) {
    mainWindow.loadFile(distIndexPath);
  } else {
    mainWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(`
      <div style="font-family: system-ui, -apple-system, sans-serif; text-align: center; padding: 60px 20px; direction: rtl; background: #f8fafc; height: 100vh; box-sizing: border-box;">
        <div style="max-width: 500px; margin: 0 auto; background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
          <h2 style="color: #ef4444; margin-top: 0;">تنبيه: ملفات الواجهة غير مبنية</h2>
          <p style="color: #475569; font-size: 15px; line-height: 1.6;">تأكد من بناء ملفات الواجهة في المجلد الرئيسي قبل تشغيل Electron.</p>
          <div style="background: #0f172a; color: #38bdf8; padding: 12px; border-radius: 8px; font-family: monospace; text-align: left; margin: 20px 0; font-size: 14px;">
            npm run build
          </div>
          <p style="color: #64748b; font-size: 14px;">ثم من داخل مجلد electron شغل:</p>
          <div style="background: #0f172a; color: #38bdf8; padding: 12px; border-radius: 8px; font-family: monospace; text-align: left; margin: 20px 0; font-size: 14px;">
            npm start
          </div>
        </div>
      </div>
    `)}`);
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  // Initialize SQLite Database
  const dbPath = path.join(app.getPath('userData'), 'archive.sqlite');
  archiveDB = new ArchiveDatabase(dbPath);
  await archiveDB.init();

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (archiveDB) archiveDB.close();
  if (process.platform !== 'darwin') app.quit();
});

// IPC Communications

// 1. Open Native File Selection Dialog
ipcMain.handle('dialog:openFile', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'اختر الملفات لأرشفتها',
    buttonLabel: 'إضافة للأرشيف',
    properties: ['openFile', 'multiSelections']
  });

  if (result.canceled || result.filePaths.length === 0) return null;

  const copiedFiles = [];
  for (const srcPath of result.filePaths) {
    const filename = path.basename(srcPath);
    const destName = `${Date.now()}_${filename}`;
    const destPath = path.join(USER_STORAGE_DIR, destName);

    // Copy file to local safe storage
    fs.copyFileSync(srcPath, destPath);
    const stats = fs.statSync(destPath);

    copiedFiles.push({
      originalPath: srcPath,
      savedName: destName,
      fullPath: destPath,
      filename: filename,
      size: stats.size
    });
  }

  return copiedFiles;
});

// 2. Export File to User Selected Location
ipcMain.handle('dialog:saveFile', async (_event, { filename, sourcePath }) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'تصدير نسخة من الملف',
    defaultPath: filename,
    buttonLabel: 'حفظ الملف'
  });

  if (result.canceled || !result.filePath) return false;

  try {
    fs.copyFileSync(sourcePath, result.filePath);
    return true;
  } catch (err) {
    console.error('Error saving file:', err);
    return false;
  }
});

// 3. Open File with Default OS App
ipcMain.handle('file:openExternal', async (_event, filePath) => {
  return await shell.openPath(filePath);
});

// 4. Database IPC Wrappers
ipcMain.handle('db:getFiles', async (_event, filters) => {
  return await archiveDB.getFiles(filters);
});

ipcMain.handle('db:addFile', async (_event, fileData) => {
  return await archiveDB.addFile(fileData);
});

ipcMain.handle('db:deleteFile', async (_event, id) => {
  return await archiveDB.deleteFile(id);
});
