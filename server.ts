import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

// Enable JSON body parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Directories setup
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
const DB_FILE = path.join(process.cwd(), 'database.json');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Data structures
interface DBStructure {
  files: any[];
  folders: any[];
  settings: {
    maxStorageBytes: number;
    currentUserId: string;
  };
  activityLogs: any[];
}

function loadDB(): DBStructure {
  if (!fs.existsSync(DB_FILE)) {
    const initialDB: DBStructure = {
      files: [],
      folders: [
        { id: 'folder-1', name: 'المستندات الرسمية', color: '#3b82f6', icon: 'file-text', parentId: null, createdAt: new Date().toISOString() },
        { id: 'folder-2', name: 'العقود والاتفاقيات', color: '#10b981', icon: 'briefcase', parentId: null, createdAt: new Date().toISOString() },
        { id: 'folder-3', name: 'الهويات والشهادات', color: '#f59e0b', icon: 'shield', parentId: null, createdAt: new Date().toISOString() },
        { id: 'folder-4', name: 'التقارير المالية', color: '#8b5cf6', icon: 'bar-chart', parentId: null, createdAt: new Date().toISOString() },
      ],
      settings: {
        maxStorageBytes: 500 * 1024 * 1024, // 500 MB limit
        currentUserId: 'user-1'
      },
      activityLogs: [
        { id: 'log-1', action: 'إنشاء النظام', details: 'تم تهيئة نظام الأرشيف الإلكتروني وإدارة الملفات بنجاح', timestamp: new Date().toISOString() }
      ]
    };

    // Seed initial demo files in UPLOADS_DIR and DB
    const demoFiles: any[] = [
      {
        id: 'file-demo-1',
        name: 'شهادة ميلاد احمد.pdf',
        originalName: 'شهادة ميلاد احمد.pdf',
        path: '',
        size: 245000,
        mimeType: 'application/pdf',
        category: 'pdf',
        folderId: 'folder-3',
        isTrash: false,
        ownerId: 'user-1',
        ownerName: 'محمد أحمد',
        sharedWith: [],
        uploadDate: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
        updatedAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
        content: '%PDF-1.4\n1 0 obj\n<< /Title (شهادة ميلاد) /Author (وزارة الداخلية) >>\nendobj\n...'
      },
      {
        id: 'file-demo-2',
        name: 'بطاقة الرقم القومي يوسف.png',
        originalName: 'بطاقة الرقم القومي يوسف.png',
        path: '',
        size: 480000,
        mimeType: 'image/png',
        category: 'image',
        folderId: 'folder-3',
        isTrash: false,
        ownerId: 'user-1',
        ownerName: 'محمد أحمد',
        sharedWith: [
          { userId: 'user-2', userName: 'أحمد علي', role: 'viewer', sharedAt: new Date().toISOString() }
        ],
        uploadDate: new Date(Date.now() - 3600000 * 12).toISOString(),
        updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
        content: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
      },
      {
        id: 'file-demo-3',
        name: 'عقد توريد البرمجيات 2026.pdf',
        originalName: 'عقد توريد البرمجيات 2026.pdf',
        path: '',
        size: 1250000,
        mimeType: 'application/pdf',
        category: 'pdf',
        folderId: 'folder-2',
        isTrash: false,
        ownerId: 'user-1',
        ownerName: 'محمد أحمد',
        sharedWith: [],
        uploadDate: new Date(Date.now() - 3600000 * 5).toISOString(),
        updatedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        content: 'مستند عقد قانوني رسمى بين شركة البرمجيات والعميل...'
      },
      {
        id: 'file-demo-4',
        name: 'تقرير المبيعات السنوي.xlsx',
        originalName: 'تقرير المبيعات السنوي.xlsx',
        path: '',
        size: 620000,
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        category: 'document',
        folderId: 'folder-4',
        isTrash: false,
        ownerId: 'user-1',
        ownerName: 'محمد أحمد',
        sharedWith: [],
        uploadDate: new Date(Date.now() - 3600000 * 48).toISOString(),
        updatedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
        content: 'جدول البيانات المالية للربع الأخير'
      },
      {
        id: 'file-demo-5',
        name: 'ملاحظات الاجتماع الأسبوعي.txt',
        originalName: 'ملاحظات الاجتماع الأسبوعي.txt',
        path: '',
        size: 12000,
        mimeType: 'text/plain',
        category: 'document',
        folderId: null,
        isTrash: false,
        ownerId: 'user-2',
        ownerName: 'أحمد علي',
        sharedWith: [
          { userId: 'user-1', userName: 'محمد أحمد', role: 'editor', sharedAt: new Date().toISOString() }
        ],
        uploadDate: new Date(Date.now() - 3600000 * 2).toISOString(),
        updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        content: 'جدول أعمال الاجتماع الأسبوعي:\n1. مراجعة متطلبات نظام الأرشيف الإلكتروني\n2. الاعتماد النهائي للائحة الموارد البشرية\n3. توزيع المهام البرمجية'
      },
      {
        id: 'file-demo-6',
        name: 'ملف قديم للمراجعة.zip',
        originalName: 'ملف قديم للمراجعة.zip',
        path: '',
        size: 3400000,
        mimeType: 'application/zip',
        category: 'archive',
        folderId: null,
        isTrash: true,
        trashedAt: new Date(Date.now() - 3600000 * 10).toISOString(),
        ownerId: 'user-1',
        ownerName: 'محمد أحمد',
        sharedWith: [],
        uploadDate: new Date(Date.now() - 3600000 * 100).toISOString(),
        updatedAt: new Date(Date.now() - 3600000 * 10).toISOString(),
        content: 'PK...'
      }
    ];

    demoFiles.forEach(f => {
      const diskFileName = `${f.id}_${f.originalName}`;
      const diskPath = path.join(UPLOADS_DIR, diskFileName);
      f.path = diskFileName;
      try {
        fs.writeFileSync(diskPath, f.content || 'محتوى تجريبي للملف المخزن محلياً');
      } catch (err) {
        console.error('Error writing demo file:', err);
      }
      delete f.content;
      initialDB.files.push(f);
    });

    saveDB(initialDB);
    return initialDB;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading DB, resetting:', err);
    fs.unlinkSync(DB_FILE);
    return loadDB();
  }
}

function saveDB(db: DBStructure) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

// Multer storage engine
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const fileId = 'file_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const safeName = Buffer.from(file.originalname, 'latin1').toString('utf8');
    cb(null, `${fileId}_${safeName}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100 MB max single upload
});

// Helper to determine category from mimetype & filename
function getCategory(mimeType: string, filename: string): string {
  const lowerName = filename.toLowerCase();
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType === 'application/pdf' || lowerName.endsWith('.pdf')) return 'pdf';
  if (
    mimeType.startsWith('text/') ||
    mimeType.includes('document') ||
    mimeType.includes('sheet') ||
    mimeType.includes('presentation') ||
    lowerName.endsWith('.doc') || lowerName.endsWith('.docx') ||
    lowerName.endsWith('.xls') || lowerName.endsWith('.xlsx') ||
    lowerName.endsWith('.ppt') || lowerName.endsWith('.pptx') ||
    lowerName.endsWith('.txt')
  ) return 'document';
  if (
    mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar') || mimeType.includes('compressed') ||
    lowerName.endsWith('.zip') || lowerName.endsWith('.rar') || lowerName.endsWith('.7z')
  ) return 'archive';
  if (mimeType.startsWith('audio/') || lowerName.endsWith('.mp3') || lowerName.endsWith('.wav')) return 'audio';
  if (mimeType.startsWith('video/') || lowerName.endsWith('.mp4') || lowerName.endsWith('.mkv')) return 'video';
  return 'other';
}

// API Routes

// 1. GET /api/files - Get files list with filters
app.get('/api/files', (req: Request, res: Response) => {
  const db = loadDB();
  let files = [...db.files];

  const search = (req.query.search as string || '').trim().toLowerCase();
  const category = req.query.category as string || '';
  const folderId = req.query.folderId as string | undefined;
  const isTrash = req.query.trash === 'true';
  const isShared = req.query.shared === 'true';
  const sort = req.query.sort as string || 'newest';

  // Filter by Trash status
  if (isTrash) {
    files = files.filter(f => f.isTrash);
  } else {
    files = files.filter(f => !f.isTrash);
  }

  // Filter by Shared
  if (isShared && !isTrash) {
    files = files.filter(f => f.sharedWith && f.sharedWith.length > 0);
  }

  // Filter by Folder
  if (folderId !== undefined && !isTrash && !isShared) {
    if (folderId === 'null' || folderId === '') {
      files = files.filter(f => f.folderId === null);
    } else if (folderId !== 'all') {
      files = files.filter(f => f.folderId === folderId);
    }
  }

  // Filter by Search Query
  if (search) {
    files = files.filter(f =>
      f.name.toLowerCase().includes(search) ||
      f.originalName.toLowerCase().includes(search) ||
      (f.ownerName && f.ownerName.toLowerCase().includes(search))
    );
  }

  // Filter by Category
  if (category && category !== 'all') {
    files = files.filter(f => f.category === category);
  }

  // Sorting
  files.sort((a, b) => {
    if (sort === 'newest') return new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime();
    if (sort === 'oldest') return new Date(a.uploadDate).getTime() - new Date(b.uploadDate).getTime();
    if (sort === 'size_desc') return b.size - a.size;
    if (sort === 'size_asc') return a.size - b.size;
    if (sort === 'name_asc') return a.name.localeCompare(b.name, 'ar');
    return 0;
  });

  // Attach folder name
  const folderMap = new Map(db.folders.map(f => [f.id, f.name]));
  const result = files.map(f => ({
    ...f,
    folderName: f.folderId ? folderMap.get(f.folderId) || 'مجلد غير معروف' : 'المجلد الرئيسي'
  }));

  res.json({ success: true, files: result });
});

// 2. POST /api/files/upload - File upload endpoint
app.post('/api/files/upload', upload.array('files'), (req: Request, res: Response) => {
  const reqFiles = req.files as Express.Multer.File[];
  if (!reqFiles || reqFiles.length === 0) {
    res.status(400).json({ success: false, message: 'لم يتم اختيار أي ملف للرفع' });
    return;
  }

  const folderId = req.body.folderId && req.body.folderId !== 'null' && req.body.folderId !== 'undefined' ? req.body.folderId : null;
  const db = loadDB();

  const uploadedRecords: any[] = [];

  for (const file of reqFiles) {
    let originalName = file.originalname;
    try {
      originalName = Buffer.from(file.originalname, 'latin1').toString('utf8');
    } catch (e) {
      originalName = file.originalname;
    }

    const fileId = 'file_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
    const category = getCategory(file.mimetype, originalName);

    const record = {
      id: fileId,
      name: originalName,
      originalName: originalName,
      path: file.filename,
      size: file.size,
      mimeType: file.mimetype || 'application/octet-stream',
      category: category,
      folderId: folderId,
      isTrash: false,
      ownerId: db.settings.currentUserId || 'user-1',
      ownerName: 'محمد أحمد',
      sharedWith: [],
      uploadDate: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    db.files.push(record);
    uploadedRecords.push(record);
  }

  db.activityLogs.unshift({
    id: 'log_' + Date.now(),
    action: 'رفع ملفات',
    details: `تم رفع ${uploadedRecords.length} ملف بنجاح`,
    timestamp: new Date().toISOString()
  });

  saveDB(db);
  res.json({ success: true, files: uploadedRecords, message: `تم رفع ${uploadedRecords.length} ملف بنجاح` });
});

// 3. POST /api/files/create-text - Create text document
app.post('/api/files/create-text', (req: Request, res: Response) => {
  const { name, content, folderId } = req.body;
  if (!name || !name.trim()) {
    res.status(400).json({ success: false, message: 'يرجى إدخال اسم المستند' });
    return;
  }

  const db = loadDB();
  const fileId = 'file_txt_' + Date.now();
  let fileName = name.trim();
  if (!fileName.endsWith('.txt') && !fileName.endsWith('.md')) {
    fileName += '.txt';
  }

  const diskFileName = `${fileId}_${fileName}`;
  const diskPath = path.join(UPLOADS_DIR, diskFileName);
  fs.writeFileSync(diskPath, content || '', 'utf-8');

  const fileStats = fs.statSync(diskPath);

  const record = {
    id: fileId,
    name: fileName,
    originalName: fileName,
    path: diskFileName,
    size: fileStats.size,
    mimeType: 'text/plain; charset=utf-8',
    category: 'document',
    folderId: folderId || null,
    isTrash: false,
    ownerId: 'user-1',
    ownerName: 'محمد أحمد',
    sharedWith: [],
    uploadDate: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.files.push(record);
  saveDB(db);

  res.json({ success: true, file: record, message: 'تم إنشاء المستند النصي بنجاح' });
});

// 4. GET /api/files/preview/:id - Serve file preview
app.get('/api/files/preview/:id', (req: Request, res: Response) => {
  const db = loadDB();
  const fileRecord = db.files.find(f => f.id === req.params.id);
  if (!fileRecord) {
    res.status(404).send('الملف غير موجود في قاعدة البيانات');
    return;
  }

  const filePath = path.join(UPLOADS_DIR, fileRecord.path);
  if (!fs.existsSync(filePath)) {
    // If file doesn't exist physically, create sample text
    fs.writeFileSync(filePath, `محتوى تلقائي للملف المعاين: ${fileRecord.name}`);
  }

  res.setHeader('Content-Type', fileRecord.mimeType || 'application/octet-stream');
  res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(fileRecord.name)}"`);
  res.sendFile(filePath);
});

// 5. GET /api/files/download/:id - Download file
app.get('/api/files/download/:id', (req: Request, res: Response) => {
  const db = loadDB();
  const fileRecord = db.files.find(f => f.id === req.params.id);
  if (!fileRecord) {
    res.status(404).json({ success: false, message: 'الملف غير موجود' });
    return;
  }

  const filePath = path.join(UPLOADS_DIR, fileRecord.path);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, `محتوى الملف ${fileRecord.name}`);
  }

  res.download(filePath, fileRecord.originalName || fileRecord.name);
});

// 6. PATCH /api/files/:id/rename - Rename file
app.patch('/api/files/:id/rename', (req: Request, res: Response) => {
  const { name } = req.body;
  if (!name || !name.trim()) {
    res.status(400).json({ success: false, message: 'يرجى تقديم اسم جديد صحيح' });
    return;
  }

  const db = loadDB();
  const fileIndex = db.files.findIndex(f => f.id === req.params.id);
  if (fileIndex === -1) {
    res.status(404).json({ success: false, message: 'الملف غير موجود' });
    return;
  }

  db.files[fileIndex].name = name.trim();
  db.files[fileIndex].updatedAt = new Date().toISOString();
  saveDB(db);

  res.json({ success: true, file: db.files[fileIndex], message: 'تم تعديل اسم الملف بنجاح' });
});

// 7. PATCH /api/files/:id/move - Move file to folder
app.patch('/api/files/:id/move', (req: Request, res: Response) => {
  const { folderId } = req.body;
  const db = loadDB();
  const fileIndex = db.files.findIndex(f => f.id === req.params.id);
  if (fileIndex === -1) {
    res.status(404).json({ success: false, message: 'الملف غير موجود' });
    return;
  }

  const targetFolderId = folderId === 'null' || folderId === '' || folderId === null ? null : folderId;
  db.files[fileIndex].folderId = targetFolderId;
  db.files[fileIndex].updatedAt = new Date().toISOString();
  saveDB(db);

  res.json({ success: true, file: db.files[fileIndex], message: 'تم نقل الملف بنجاح' });
});

// 8. PATCH /api/files/:id/trash - Move to trash or restore
app.patch('/api/files/:id/trash', (req: Request, res: Response) => {
  const { restore } = req.body;
  const db = loadDB();
  const fileIndex = db.files.findIndex(f => f.id === req.params.id);
  if (fileIndex === -1) {
    res.status(404).json({ success: false, message: 'الملف غير موجود' });
    return;
  }

  if (restore) {
    db.files[fileIndex].isTrash = false;
    db.files[fileIndex].trashedAt = null;
  } else {
    db.files[fileIndex].isTrash = true;
    db.files[fileIndex].trashedAt = new Date().toISOString();
  }

  saveDB(db);
  res.json({
    success: true,
    file: db.files[fileIndex],
    message: restore ? 'تم استرجاع الملف من سلة المهملات' : 'تم نقل الملف إلى سلة المهملات'
  });
});

// 9. DELETE /api/files/:id - Permanently delete file
app.delete('/api/files/:id', (req: Request, res: Response) => {
  const db = loadDB();
  const fileIndex = db.files.findIndex(f => f.id === req.params.id);
  if (fileIndex === -1) {
    res.status(404).json({ success: false, message: 'الملف غير موجود' });
    return;
  }

  const fileRecord = db.files[fileIndex];
  const filePath = path.join(UPLOADS_DIR, fileRecord.path);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.error('Error deleting file from disk:', err);
    }
  }

  db.files.splice(fileIndex, 1);
  saveDB(db);

  res.json({ success: true, message: 'تم حذف الملف نهائياً من القرص الصلب وقاعدة البيانات' });
});

// 10. POST /api/files/:id/share - Share file
app.post('/api/files/:id/share', (req: Request, res: Response) => {
  const { userId, userName, role } = req.body;
  const db = loadDB();
  const fileIndex = db.files.findIndex(f => f.id === req.params.id);
  if (fileIndex === -1) {
    res.status(404).json({ success: false, message: 'الملف غير موجود' });
    return;
  }

  const file = db.files[fileIndex];
  if (!file.sharedWith) file.sharedWith = [];

  const existingIndex = file.sharedWith.findIndex((s: any) => s.userId === userId);
  if (existingIndex > -1) {
    file.sharedWith[existingIndex].role = role;
  } else {
    file.sharedWith.push({
      userId,
      userName: userName || 'مستخدم',
      role: role || 'viewer',
      sharedAt: new Date().toISOString()
    });
  }

  saveDB(db);
  res.json({ success: true, file, message: `تمت مشاركة الملف مع ${userName}` });
});

// 11. DELETE /api/files/:id/share/:userId - Unshare file
app.delete('/api/files/:id/share/:userId', (req: Request, res: Response) => {
  const db = loadDB();
  const fileIndex = db.files.findIndex(f => f.id === req.params.id);
  if (fileIndex === -1) {
    res.status(404).json({ success: false, message: 'الملف غير موجود' });
    return;
  }

  const file = db.files[fileIndex];
  if (file.sharedWith) {
    file.sharedWith = file.sharedWith.filter((s: any) => s.userId !== req.params.userId);
  }

  saveDB(db);
  res.json({ success: true, file, message: 'تم إلغاء مشاركة الملف' });
});

// 12. GET /api/folders - List all folders
app.get('/api/folders', (_req: Request, res: Response) => {
  const db = loadDB();
  const activeFiles = db.files.filter(f => !f.isTrash);

  const foldersWithStats = db.folders.map(folder => {
    const folderFiles = activeFiles.filter(f => f.folderId === folder.id);
    const totalSize = folderFiles.reduce((acc, f) => acc + (f.size || 0), 0);
    return {
      ...folder,
      fileCount: folderFiles.length,
      totalSize
    };
  });

  res.json({ success: true, folders: foldersWithStats });
});

// 13. POST /api/folders - Create new folder
app.post('/api/folders', (req: Request, res: Response) => {
  const { name, color, icon, parentId } = req.body;
  if (!name || !name.trim()) {
    res.status(400).json({ success: false, message: 'يرجى إدخال اسم المجلد' });
    return;
  }

  const db = loadDB();
  const newFolder = {
    id: 'folder_' + Date.now(),
    name: name.trim(),
    color: color || '#3b82f6',
    icon: icon || 'folder',
    parentId: parentId || null,
    createdAt: new Date().toISOString()
  };

  db.folders.push(newFolder);
  saveDB(db);

  res.json({ success: true, folder: newFolder, message: 'تم إنشاء المجلد بنجاح' });
});

// 14. PATCH /api/folders/:id - Rename folder
app.patch('/api/folders/:id', (req: Request, res: Response) => {
  const { name, color } = req.body;
  const db = loadDB();
  const folderIndex = db.folders.findIndex(f => f.id === req.params.id);
  if (folderIndex === -1) {
    res.status(404).json({ success: false, message: 'المجلد غير موجود' });
    return;
  }

  if (name && name.trim()) db.folders[folderIndex].name = name.trim();
  if (color) db.folders[folderIndex].color = color;

  saveDB(db);
  res.json({ success: true, folder: db.folders[folderIndex], message: 'تم تحديث المجلد بنجاح' });
});

// 15. DELETE /api/folders/:id - Delete folder
app.delete('/api/folders/:id', (req: Request, res: Response) => {
  const db = loadDB();
  const folderIndex = db.folders.findIndex(f => f.id === req.params.id);
  if (folderIndex === -1) {
    res.status(404).json({ success: false, message: 'المجلد غير موجود' });
    return;
  }

  const folderId = req.params.id;
  // Move all files inside this folder to root folder
  db.files.forEach(f => {
    if (f.folderId === folderId) {
      f.folderId = null;
    }
  });

  db.folders.splice(folderIndex, 1);
  saveDB(db);

  res.json({ success: true, message: 'تم حذف المجلد بنجاح ونقل ملفاته إلى المجلد الرئيسي' });
});

// 16. GET /api/analytics - Get storage statistics
app.get('/api/analytics', (_req: Request, res: Response) => {
  const db = loadDB();
  const activeFiles = db.files.filter(f => !f.isTrash);
  const trashFiles = db.files.filter(f => f.isTrash);

  const usedBytes = activeFiles.reduce((sum, f) => sum + (f.size || 0), 0);
  const trashSize = trashFiles.reduce((sum, f) => sum + (f.size || 0), 0);
  const totalBytes = db.settings.maxStorageBytes || (500 * 1024 * 1024);
  const usedPercentage = Math.min(100, Number(((usedBytes / totalBytes) * 100).toFixed(1)));

  // Category breakdown
  const categoryConfig: Record<string, { label: string; color: string }> = {
    pdf: { label: 'مستندات PDF', color: '#ef4444' },
    image: { label: 'الصور', color: '#10b981' },
    document: { label: 'المستندات والنصوص', color: '#3b82f6' },
    archive: { label: 'الملفات المضغوطة', color: '#f59e0b' },
    audio: { label: 'الملفات الصوتية', color: '#ec4899' },
    video: { label: 'الفيديوهات', color: '#8b5cf6' },
    other: { label: 'ملفات أخرى', color: '#6b7280' }
  };

  const categoryStatsMap = new Map<string, { count: number; size: number }>();

  activeFiles.forEach(f => {
    const cat = f.category || 'other';
    const current = categoryStatsMap.get(cat) || { count: 0, size: 0 };
    categoryStatsMap.set(cat, {
      count: current.count + 1,
      size: current.size + (f.size || 0)
    });
  });

  const categoryStats = Object.keys(categoryConfig).map(catKey => {
    const stats = categoryStatsMap.get(catKey) || { count: 0, size: 0 };
    return {
      category: catKey,
      label: categoryConfig[catKey].label,
      count: stats.count,
      size: stats.size,
      color: categoryConfig[catKey].color
    };
  });

  res.json({
    success: true,
    stats: {
      usedBytes,
      totalBytes,
      usedPercentage,
      totalFiles: activeFiles.length,
      totalFolders: db.folders.length,
      trashFilesCount: trashFiles.length,
      trashSize,
      categoryStats
    }
  });
});

// 17. POST /api/trash/empty - Empty trash permanently
app.post('/api/trash/empty', (_req: Request, res: Response) => {
  const db = loadDB();
  const trashFiles = db.files.filter(f => f.isTrash);

  trashFiles.forEach(f => {
    const filePath = path.join(UPLOADS_DIR, f.path);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.error('Error deleting file from disk:', err);
      }
    }
  });

  db.files = db.files.filter(f => !f.isTrash);
  saveDB(db);

  res.json({ success: true, message: `تم تفريغ سلة المهملات وحذف ${trashFiles.length} ملف نهائياً` });
});

// 18. POST /api/bulk-action - Perform bulk operations
app.post('/api/bulk-action', (req: Request, res: Response) => {
  const { action, fileIds, targetFolderId } = req.body;
  if (!fileIds || !Array.isArray(fileIds) || fileIds.length === 0) {
    res.status(400).json({ success: false, message: 'لم يتم تحديد أي ملفات' });
    return;
  }

  const db = loadDB();

  if (action === 'trash') {
    db.files.forEach(f => {
      if (fileIds.includes(f.id)) {
        f.isTrash = true;
        f.trashedAt = new Date().toISOString();
      }
    });
  } else if (action === 'restore') {
    db.files.forEach(f => {
      if (fileIds.includes(f.id)) {
        f.isTrash = false;
        f.trashedAt = null;
      }
    });
  } else if (action === 'move') {
    const dest = targetFolderId === 'null' || !targetFolderId ? null : targetFolderId;
    db.files.forEach(f => {
      if (fileIds.includes(f.id)) {
        f.folderId = dest;
      }
    });
  } else if (action === 'delete') {
    const toDelete = db.files.filter(f => fileIds.includes(f.id));
    toDelete.forEach(f => {
      const filePath = path.join(UPLOADS_DIR, f.path);
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath); } catch (e) {}
      }
    });
    db.files = db.files.filter(f => !fileIds.includes(f.id));
  }

  saveDB(db);
  res.json({ success: true, message: `تم تطبيق الإجراء على ${fileIds.length} ملف بنجاح` });
});

// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
