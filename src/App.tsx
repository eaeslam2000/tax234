import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { HeaderActions } from './components/HeaderActions';
import { StorageBar } from './components/StorageBar';
import { SearchBarAndFilters } from './components/SearchBarAndFilters';
import { FileGrid } from './components/FileGrid';
import { FileList } from './components/FileList';
import { FilePreviewModal } from './components/FilePreviewModal';
import { UploadModal } from './components/UploadModal';
import { NewFolderModal } from './components/NewFolderModal';
import { NewDocumentModal } from './components/NewDocumentModal';
import { ShareModal } from './components/ShareModal';
import { MoveModal } from './components/MoveModal';
import { RenameModal } from './components/RenameModal';
import { BulkActionBar } from './components/BulkActionBar';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { ElectronKitModal } from './components/ElectronKitModal';

import { 
  FileItem, 
  FolderItem, 
  StorageStats, 
  AppUser, 
  SortField, 
  ActiveTab 
} from './types';

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') === 'dark' || true;
  });

  useEffect(() => {
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Current User
  const [currentUser, setCurrentUser] = useState<AppUser>({
    id: 'user-1',
    name: 'محمد أحمد',
    role: 'مدير النظام (Admin)',
    avatar: 'م'
  });

  // Main Tabs & Views
  const [activeTab, setActiveTab] = useState<ActiveTab>('my_files');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSort, setSelectedSort] = useState<SortField>('newest');
  const [selectedFolderId, setSelectedFolderId] = useState('all');

  // Data States
  const [files, setFiles] = useState<FileItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [stats, setStats] = useState<StorageStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Selection for bulk actions
  const [selectedFileIds, setSelectedFileIds] = useState<string[]>([]);

  // Modals
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [moveFile, setMoveFile] = useState<FileItem | null>(null);
  const [shareFile, setShareFile] = useState<FileItem | null>(null);
  const [renameFile, setRenameFile] = useState<FileItem | null>(null);

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isFolderOpen, setIsFolderOpen] = useState(false);
  const [isDocOpen, setIsDocOpen] = useState(false);
  const [isElectronOpen, setIsElectronOpen] = useState(false);

  // Fetch Data Callback
  const loadAppData = useCallback(async () => {
    setLoading(true);
    try {
      const isTrash = activeTab === 'trash';
      const isShared = activeTab === 'shared';

      // Build query params
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedCategory && selectedCategory !== 'all') params.append('category', selectedCategory);
      if (selectedSort) params.append('sort', selectedSort);
      if (isTrash) params.append('trash', 'true');
      if (isShared) params.append('shared', 'true');
      if (!isTrash && !isShared && selectedFolderId !== 'all') {
        params.append('folderId', selectedFolderId);
      }

      const [filesRes, foldersRes, statsRes] = await Promise.all([
        fetch(`/api/files?${params.toString()}`),
        fetch('/api/folders'),
        fetch('/api/analytics')
      ]);

      const filesData = await filesRes.json();
      const foldersData = await foldersRes.json();
      const statsData = await statsRes.json();

      if (filesData.success) setFiles(filesData.files);
      if (foldersData.success) setFolders(foldersData.folders);
      if (statsData.success) setStats(statsData.stats);
    } catch (err) {
      console.error('Error fetching archive data:', err);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory, selectedSort, selectedFolderId, activeTab]);

  useEffect(() => {
    loadAppData();
  }, [loadAppData]);

  // Handle Select All Toggle
  const handleToggleSelectAll = () => {
    if (selectedFileIds.length === files.length && files.length > 0) {
      setSelectedFileIds([]);
    } else {
      setSelectedFileIds(files.map(f => f.id));
    }
  };

  // Toggle single file selection
  const handleToggleSelectFile = (id: string) => {
    setSelectedFileIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Actions
  const handleDownload = (file: FileItem) => {
    window.open(`/api/files/download/${file.id}`, '_blank');
  };

  const handleTrashFile = async (file: FileItem) => {
    try {
      await fetch(`/api/files/${file.id}/trash`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restore: false })
      });
      loadAppData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRestoreFile = async (file: FileItem) => {
    try {
      await fetch(`/api/files/${file.id}/trash`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ restore: true })
      });
      loadAppData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePermanent = async (file: FileItem) => {
    if (!window.confirm(`هل أنت تأكد من الحذف النهائي للملف "${file.name}"؟ لا يمكن التراجع عن هذا الإجراء.`)) return;
    try {
      await fetch(`/api/files/${file.id}`, { method: 'DELETE' });
      loadAppData();
    } catch (err) {
      console.error(err);
    }
  };

  // Bulk Actions
  const handleBulkAction = async (action: 'trash' | 'restore' | 'delete') => {
    if (selectedFileIds.length === 0) return;
    if (action === 'delete' && !window.confirm(`هل أنت تأكد من الحذف النهائي لـ ${selectedFileIds.length} ملفات؟`)) return;

    try {
      await fetch('/api/bulk-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, fileIds: selectedFileIds })
      });
      setSelectedFileIds([]);
      loadAppData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEmptyTrash = async () => {
    if (!window.confirm('هل أنت تأكد من تفريغ سلة المهملات بالكامل؟ سينتج عن ذلك حذف كافة الملفات المحذوفة نهائياً.')) return;
    try {
      await fetch('/api/trash/empty', { method: 'POST' });
      loadAppData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className={`min-h-screen transition-colors font-sans antialiased text-right dir-rtl ${
      darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
    }`}>
      
      {/* Top Navbar */}
      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onOpenElectronModal={() => setIsElectronOpen(true)}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Header Visual Tabs Bar */}
        <HeaderActions
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setSelectedFileIds([]);
          }}
          onOpenUploadModal={() => setIsUploadOpen(true)}
          onOpenNewFolderModal={() => setIsFolderOpen(true)}
          onOpenNewDocumentModal={() => setIsDocOpen(true)}
          trashCount={stats?.trashFilesCount || 0}
          sharedCount={files.filter(f => f.sharedWith && f.sharedWith.length > 0).length}
          darkMode={darkMode}
        />

        {/* Storage Bar Indicator */}
        <StorageBar stats={stats} darkMode={darkMode} />

        {/* Tab Content Display */}
        {activeTab !== 'analytics' ? (
          <div className="space-y-4">
            
            {/* Search, Filter & Folder Chips Controls */}
            <SearchBarAndFilters
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              selectedSort={selectedSort}
              setSelectedSort={setSelectedSort}
              selectedFolderId={selectedFolderId}
              setSelectedFolderId={setSelectedFolderId}
              folders={folders}
              onOpenNewFolderModal={() => setIsFolderOpen(true)}
              onRefresh={loadAppData}
              viewMode={viewMode}
              setViewMode={setViewMode}
              selectAll={selectedFileIds.length === files.length && files.length > 0}
              onToggleSelectAll={handleToggleSelectAll}
              totalVisibleFiles={files.length}
              darkMode={darkMode}
            />

            {/* File List / Grid Display */}
            {loading ? (
              <div className="p-12 text-center text-slate-400 font-bold">
                جاري تحميل الملفات والأرشيف...
              </div>
            ) : viewMode === 'grid' ? (
              <FileGrid
                files={files}
                selectedFileIds={selectedFileIds}
                onToggleSelectFile={handleToggleSelectFile}
                onPreview={(f) => setPreviewFile(f)}
                onDownload={handleDownload}
                onMove={(f) => setMoveFile(f)}
                onShare={(f) => setShareFile(f)}
                onRename={(f) => setRenameFile(f)}
                onDelete={activeTab === 'trash' ? handleDeletePermanent : handleTrashFile}
                onRestore={handleRestoreFile}
                isTrashMode={activeTab === 'trash'}
                darkMode={darkMode}
              />
            ) : (
              <FileList
                files={files}
                selectedFileIds={selectedFileIds}
                onToggleSelectFile={handleToggleSelectFile}
                onPreview={(f) => setPreviewFile(f)}
                onDownload={handleDownload}
                onMove={(f) => setMoveFile(f)}
                onShare={(f) => setShareFile(f)}
                onRename={(f) => setRenameFile(f)}
                onDelete={activeTab === 'trash' ? handleDeletePermanent : handleTrashFile}
                onRestore={handleRestoreFile}
                isTrashMode={activeTab === 'trash'}
                darkMode={darkMode}
              />
            )}

          </div>
        ) : (
          <AnalyticsDashboard
            stats={stats}
            onEmptyTrash={handleEmptyTrash}
            darkMode={darkMode}
          />
        )}

      </main>

      {/* Floating Bulk Action Bar */}
      <BulkActionBar
        selectedCount={selectedFileIds.length}
        onClearSelection={() => setSelectedFileIds([])}
        onBulkTrash={() => handleBulkAction('trash')}
        onBulkRestore={() => handleBulkAction('restore')}
        onBulkMove={() => {
          if (files.length > 0) setMoveFile(files.find(f => selectedFileIds.includes(f.id)) || null);
        }}
        onBulkDeletePermanent={() => handleBulkAction('delete')}
        isTrashMode={activeTab === 'trash'}
      />

      {/* Modals */}
      <FilePreviewModal
        file={previewFile}
        onClose={() => setPreviewFile(null)}
        onDownload={handleDownload}
        onShare={(f) => {
          setPreviewFile(null);
          setShareFile(f);
        }}
        darkMode={darkMode}
      />

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        folders={folders}
        selectedFolderId={selectedFolderId}
        onUploadSuccess={loadAppData}
        darkMode={darkMode}
      />

      <NewFolderModal
        isOpen={isFolderOpen}
        onClose={() => setIsFolderOpen(false)}
        onSuccess={loadAppData}
        darkMode={darkMode}
      />

      <NewDocumentModal
        isOpen={isDocOpen}
        onClose={() => setIsDocOpen(false)}
        folders={folders}
        selectedFolderId={selectedFolderId}
        onSuccess={loadAppData}
        darkMode={darkMode}
      />

      <ShareModal
        file={shareFile}
        onClose={() => setShareFile(null)}
        onSuccess={loadAppData}
        darkMode={darkMode}
      />

      <MoveModal
        file={moveFile}
        folders={folders}
        onClose={() => setMoveFile(null)}
        onSuccess={loadAppData}
        darkMode={darkMode}
      />

      <RenameModal
        file={renameFile}
        onClose={() => setRenameFile(null)}
        onSuccess={loadAppData}
        darkMode={darkMode}
      />

      <ElectronKitModal
        isOpen={isElectronOpen}
        onClose={() => setIsElectronOpen(false)}
        darkMode={darkMode}
      />

    </div>
  );
}
