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
  const startUrl = process.env.ELECTRON_START_URL || `file://${path.join(__dirname, '../dist/index.html')}`;
  mainWindow.loadURL(startUrl);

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
