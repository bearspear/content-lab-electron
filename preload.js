// Preload script for Content Lab
// This runs in the renderer process before the web page loads
// Use this to expose selected Node.js APIs to the renderer if needed

const { contextBridge } = require('electron');

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  version: process.versions.electron
});
