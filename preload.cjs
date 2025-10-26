const { contextBridge, ipcRenderer } = require('electron');

// Exposer les APIs sécurisées au processus de rendu
contextBridge.exposeInMainWorld('electronAPI', {
  // Exemple d'API pour la communication avec le processus principal
  // Vous pouvez ajouter d'autres APIs selon vos besoins
  platform: process.platform,
  version: process.versions.electron
});

// Empêcher l'accès direct aux modules Node.js
window.require = undefined;
window.module = undefined;
window.exports = undefined;
window.global = undefined;
