export type FileCategory = 'image' | 'pdf' | 'document' | 'archive' | 'audio' | 'video' | 'other';

export interface FileItem {
  id: string;
  name: string;
  originalName: string;
  path: string; // server relative path or local path
  size: number; // in bytes
  mimeType: string;
  category: FileCategory;
  uploadDate: string;
  updatedAt: string;
  folderId: string | null; // null means root folder
  folderName?: string;
  isTrash: boolean;
  trashedAt?: string | null;
  sharedWith: SharePermission[];
  ownerId: string;
  ownerName: string;
  previewUrl?: string;
  description?: string;
  tags?: string[];
}

export interface FolderItem {
  id: string;
  name: string;
  color?: string;
  icon?: string;
  parentId: string | null;
  createdAt: string;
  fileCount?: number;
  totalSize?: number;
}

export interface SharePermission {
  userId: string;
  userName: string;
  role: 'viewer' | 'editor';
  sharedAt: string;
}

export interface StorageStats {
  usedBytes: number;
  totalBytes: number;
  usedPercentage: number;
  totalFiles: number;
  totalFolders: number;
  trashFilesCount: number;
  trashSize: number;
  categoryStats: {
    category: FileCategory;
    label: string;
    count: number;
    size: number;
    color: string;
  }[];
}

export interface AppUser {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

export type SortField = 'newest' | 'oldest' | 'size_desc' | 'size_asc' | 'name_asc';
export type ActiveTab = 'my_files' | 'shared' | 'trash' | 'analytics' | 'electron_export';
