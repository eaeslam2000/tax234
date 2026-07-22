/**
 * preload.js - Electron Preload Script
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  openFileDialog: () => ipcRenderer.invoke('dialog:openFile'),
  saveFileDialog: (params) => ipcRenderer.invoke('dialog:saveFile', params),
  openExternalFile: (path) => ipcRenderer.invoke('file:openExternal', path),
  getFiles: (filters) => ipcRenderer.invoke('db:getFiles', filters),
  addFile: (fileData) => ipcRenderer.invoke('db:addFile', fileData),
  deleteFile: (id) => ipcRenderer.invoke('db:deleteFile', id)
});
