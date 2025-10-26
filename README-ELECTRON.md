# Pay Master - Application Electron

Cette application React a été configurée pour fonctionner avec Electron, permettant de créer une application desktop native.

## 🚀 Scripts disponibles

### Développement
```bash
# Démarrer l'application Electron en mode développement
npm run electron:dev

# Ou démarrer séparément :
npm run dev          # Démarrer le serveur Vite
npm run electron     # Démarrer Electron (dans un autre terminal)
```

### Production
```bash
# Construire l'application
npm run build

# Packager l'application Electron
npm run electron:pack

# Créer un installateur
npm run electron:dist
```

## 📁 Fichiers Electron

- `main.js` - Point d'entrée principal d'Electron
- `preload.js` - Script de préchargement pour la sécurité
- `package.json` - Configuration Electron Builder

## 🔧 Configuration

L'application est configurée pour :
- Charger depuis `http://localhost:5173` en développement
- Charger depuis le dossier `dist` en production
- Utiliser l'icône `logo.png`
- Créer des installateurs pour Windows, macOS et Linux

## 🚨 Sécurité

- `contextIsolation: true` - Isolation du contexte
- `nodeIntegration: false` - Pas d'intégration Node.js directe
- `enableRemoteModule: false` - Module remote désactivé
- Navigation externe bloquée

## 📦 Build

Les builds sont créés dans le dossier `release/` avec :
- Windows : Installateur NSIS (.exe)
- macOS : Image DMG (.dmg)
- Linux : AppImage (.AppImage)

## 🎯 Utilisation

1. **Développement** : `npm run electron:dev`
2. **Test** : `npm run electron` (après avoir démarré Vite)
3. **Build** : `npm run electron:dist`
4. **Installation** : Exécuter le fichier dans `release/`
