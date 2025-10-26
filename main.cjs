const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const isDev = !app.isPackaged;

// Garder une référence globale de l'objet window
let mainWindow;

function createWindow() {
  // Créer la fenêtre du navigateur
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.cjs')
    },
    icon: path.join(__dirname, 'logo.png'),
    show: false
  });

  // Charger l'application
  if (isDev) {
    // En mode développement, charger depuis le serveur Vite
    mainWindow.loadURL('http://localhost:5173');
    // Ouvrir les outils de développement
    mainWindow.webContents.openDevTools();
  } else {
    // En production, charger depuis le build
    const distPath = path.join(__dirname, 'dist', 'index.html');
    if (require('fs').existsSync(distPath)) {
      mainWindow.loadFile(distPath);
      console.log('Loading production build from:', distPath);
    } else {
      // Fallback: essayer de charger depuis le serveur de développement
      mainWindow.loadURL('http://localhost:5173');
      console.log('Build not found, falling back to dev server');
    }
  }

  // Afficher la fenêtre quand elle est prête
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Gérer la fermeture de la fenêtre
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Créer la fenêtre quand l'app est prête
app.whenReady().then(() => {
  createWindow();

  // Sur macOS, recréer la fenêtre quand l'icône du dock est cliquée
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quitter quand toutes les fenêtres sont fermées
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Gérer les erreurs de sécurité
app.on('web-contents-created', (event, contents) => {
  contents.on('new-window', (event, navigationUrl) => {
    event.preventDefault();
    // Empêcher l'ouverture de nouvelles fenêtres
  });
});

// Empêcher la navigation vers des URLs externes
app.on('web-contents-created', (event, contents) => {
  contents.on('will-navigate', (event, navigationUrl) => {
    const parsedUrl = new URL(navigationUrl);
    
    if (parsedUrl.origin !== 'http://localhost:5173' && !isDev) {
      event.preventDefault();
    }
  });
});
