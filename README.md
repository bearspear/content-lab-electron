# Content Lab Electron

Desktop application distribution of Content Lab - A cross-platform Electron app that packages Content Lab for macOS, Windows, and Linux.

## Overview

Content Lab Electron is a native desktop application that bundles the Content Lab Angular application using Electron. It provides a standalone app experience with proper window management, native menus, and platform-specific installers.

## Features

- **Native Desktop App** - Runs as a native application on macOS, Windows, and Linux
- **Cross-Platform** - Single codebase for all platforms
- **No Browser Required** - Self-contained Chromium engine
- **Native Menus** - Platform-specific File, Edit, View, and Window menus
- **Offline Capable** - Works without internet connection
- **Monaco Editor Support** - Full support for code editing with web workers
- **Hardware Acceleration** - Optimized rendering with GPU acceleration
- **Content Security Policy** - Secure CSP configuration for Monaco Editor

## Prerequisites

**For Building:**
- Node.js 18+
- npm 8+
- Access to Content Lab Angular build output

**For Running Built Apps:**
- No prerequisites - installers include everything needed

## Installation

```bash
# Clone or navigate to the project directory
cd content-lab-electron

# Install dependencies
npm install
```

## Project Structure

```
content-lab-electron/
├── main.js            # Electron main process
├── preload.js         # Preload script for context isolation
├── package.json       # Project and build configuration
├── app/              # Content Lab Angular app (copied from ng-md2html build)
│   ├── index.html
│   ├── assets/
│   └── *.js, *.css
├── build/            # Build resources
│   ├── icon.icns     # macOS icon
│   ├── icon.ico      # Windows icon
│   └── icon.png      # Linux icon
└── dist/             # Built applications (generated)
    ├── Content Lab-1.0.0.dmg           # macOS Intel installer
    ├── Content Lab-1.0.0-arm64.dmg     # macOS Apple Silicon installer
    ├── Content Lab Setup 1.0.0.exe     # Windows installer
    └── Content Lab-1.0.0.AppImage      # Linux AppImage
```

## Building the Application

### Step 1: Build Content Lab Angular App

First, build the Content Lab Angular application with relative base href (required for Electron's file:// protocol):

```bash
# Navigate to the ng-md2html project
cd /path/to/ng-md2html

# Build Angular app for Electron distribution
npx ng build content-lab --configuration=production --base-href ./
```

### Step 2: Copy Build to Electron App

```bash
# From content-lab-electron directory
cd /path/to/content-lab-electron

# Remove old app directory
rm -rf app

# Copy new build
cp -r /path/to/ng-md2html/dist/apps/content-lab/browser app
```

### Step 3: Build Electron Packages

**Build for Current Platform:**
```bash
npm run build
```

**Build for Specific Platform:**
```bash
# macOS only
npm run build:mac

# Windows only
npm run build:win

# Linux only
npm run build:linux
```

**Build for All Platforms:**
```bash
npm run build:all
```

This creates platform-specific packages in the `dist/` directory.

## Running the Application

### Development Mode

```bash
# Run Electron in development mode
npm start
```

This launches Electron with:
- Dev tools enabled
- App loaded from `app/` directory
- Live window for testing

### Running Built Applications

**macOS:**
```bash
# Install DMG or run from Applications folder
open "dist/Content Lab-1.0.0-arm64.dmg"
```

**Windows:**
```cmd
# Run installer or portable executable
dist\Content Lab Setup 1.0.0.exe
```

**Linux:**
```bash
# Make AppImage executable and run
chmod +x "dist/Content Lab-1.0.0.AppImage"
./dist/Content\ Lab-1.0.0.AppImage
```

## Platform-Specific Builds

### macOS

**Architectures:**
- `x64` - Intel Macs
- `arm64` - Apple Silicon (M1/M2/M3)

**Output Formats:**
- `.dmg` - Disk image installer
- `-mac.zip` - ZIP archive

**Requirements:**
- macOS 10.12+ (Sierra or later)
- APFS file system (automatically detected for ARM64)

### Windows

**Architecture:**
- `x64` - 64-bit Windows

**Output Formats:**
- `Setup.exe` - NSIS installer
- `portable.exe` - Portable executable (no installation required)

**Requirements:**
- Windows 7 or later

### Linux

**Architecture:**
- `x64` - 64-bit Linux

**Output Formats:**
- `.AppImage` - Universal Linux package
- `.deb` - Debian/Ubuntu package

**Requirements:**
- Modern Linux distribution with X11 or Wayland

## Configuration

### Electron Main Process (main.js)

The main process configuration includes:

```javascript
{
  window: {
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768
  },
  webPreferences: {
    nodeIntegration: false,        // Security: disabled
    contextIsolation: true,        // Security: enabled
    webSecurity: true,             // Security: enabled
    allowRunningInsecureContent: false
  },
  csp: {
    // Content Security Policy for Monaco Editor
    "script-src": "'self' 'unsafe-inline' 'unsafe-eval' blob:",
    "worker-src": "'self' blob:",
    "font-src": "'self' data:",
    // ... (see main.js for full CSP)
  }
}
```

### Content Security Policy

The CSP is specifically configured to support Monaco Editor:

- `blob:` in `script-src` - Required for Monaco worker execution
- `blob:` in `worker-src` - Required for web workers
- `'unsafe-eval'` - Required by Angular runtime
- `'unsafe-inline'` - Required by Angular runtime

**Important:** Both `script-src` and `worker-src` must include `blob:` for Monaco Editor to work.

### Build Configuration (package.json)

```json
{
  "build": {
    "appId": "com.contentlab.app",
    "productName": "Content Lab",
    "files": ["main.js", "preload.js", "app/**/*"],
    "mac": {
      "category": "public.app-category.developer-tools",
      "target": ["dmg", "zip"],
      "arch": ["x64", "arm64"]
    },
    "win": {
      "target": ["nsis", "portable"]
    },
    "linux": {
      "target": ["AppImage", "deb"],
      "category": "Development"
    }
  }
}
```

## Technical Details

### Monaco Editor Integration

Content Lab uses Monaco Editor for code editing, which requires special configuration in Electron:

1. **CSP Configuration** - `main.js` sets CSP headers to allow blob: URLs for workers
2. **AMD Loader** - Monaco uses RequireJS with relative paths (`./assets/monaco-editor/min/`)
3. **Worker Files** - All worker files are embedded in the app bundle
4. **Font Files** - TTF fonts for Monaco icons are included

See [MONACO-EDITOR-FIXES.md](../ng-md2html/docs/MONACO-EDITOR-FIXES.md) for detailed Monaco configuration.

### Asset Path Resolution

All asset paths in the Angular build must be relative (`./assets/`) to work with Electron's `file://` protocol:

- Monaco Editor: `./assets/monaco-editor/`
- Planet Textures: `./assets/textures/`
- Other Assets: `./assets/`

### Angular Build Requirements

Content Lab must be built with:
- **Base href:** `./` (required for file:// protocol)
- **Configuration:** production
- **Output:** `dist/apps/content-lab/browser/`

## Updating Content Lab

To update the Content Lab application in Electron:

```bash
# 1. Build latest Content Lab with relative base href
cd /path/to/ng-md2html
npx ng build content-lab --configuration=production --base-href ./

# 2. Update Electron app directory
cd /path/to/content-lab-electron
rm -rf app
cp -r /path/to/ng-md2html/dist/apps/content-lab/browser app

# 3. Rebuild Electron packages
npm run build
```

## Troubleshooting

### Monaco Editor Not Working

**Symptoms:**
- Console error: `ERR_BLOCKED_BY_CSP`
- Workers fail to load
- No syntax highlighting

**Solutions:**
1. Verify CSP in `main.js` includes `blob:` in both `script-src` and `worker-src`
2. Check that Angular build used `--base-href ./`
3. Verify Monaco assets are in `app/assets/monaco-editor/`

### Planet Textures Missing

**Symptoms:**
- Network tab shows 404 for texture files
- Planets appear as solid colors

**Solutions:**
1. Verify texture paths in `texture-repository.model.ts` use `./assets/textures/`
2. Check that textures are copied to `app/assets/textures/`
3. Rebuild Angular with `--base-href ./`

### App Won't Launch

**macOS:**
```bash
# Remove quarantine attribute
xattr -cr "/Applications/Content Lab.app"
```

**Windows:**
- Run installer as Administrator
- Check Windows Defender/Antivirus

**Linux:**
```bash
# Add execute permission to AppImage
chmod +x "Content Lab-1.0.0.AppImage"
```

### White Screen on Launch

1. Open Dev Tools: View → Toggle Developer Tools
2. Check Console for errors
3. Verify `app/index.html` exists
4. Ensure `base href` is set to `./` in index.html

### Code Signing (macOS)

Unsigned apps show "Developer cannot be verified" warning:

```bash
# Allow unsigned app (one-time)
xattr -cr "/Applications/Content Lab.app"
```

For distribution, sign the app with Apple Developer certificate.

## Development

### Modifying Electron Configuration

1. Edit `main.js` for main process changes
2. Edit `preload.js` for preload script changes
3. Test with `npm start`
4. Rebuild with `npm run build`

### Adding Native Menus

Edit the `template` array in `main.js`:

```javascript
const template = [
  {
    label: 'File',
    submenu: [/* ... */]
  },
  // Add more menu items
];
```

### Debugging

```javascript
// Enable DevTools on launch (already in main.js for development)
if (process.env.NODE_ENV === 'development') {
  mainWindow.webContents.openDevTools();
}
```

## Distribution

### File Sizes

Approximate sizes:
- **macOS DMG:** ~200-250 MB (includes Chromium)
- **Windows Setup:** ~180-220 MB
- **Linux AppImage:** ~200-240 MB

### Distribution Channels

- **macOS:** Distribute `.dmg` files
- **Windows:** Distribute `Setup.exe` (installer) or `portable.exe` (no install)
- **Linux:** Distribute `.AppImage` (universal) or `.deb` (Debian/Ubuntu)

### Auto-Updates

To add auto-updates, integrate [electron-updater](https://www.electron.build/auto-update).

## Security

- **Node Integration:** Disabled (nodeIntegration: false)
- **Context Isolation:** Enabled (contextIsolation: true)
- **Web Security:** Enabled (webSecurity: true)
- **Content Security Policy:** Configured for Monaco Editor
- **No Remote Code:** All code bundled locally

## Performance

- **Hardware Acceleration:** Enabled by default
- **Code Splitting:** Angular lazy-loaded routes
- **Asset Optimization:** Production build with compression
- **Initial Bundle:** ~2.7 MB (gzipped)

## License

MIT

## Author

Michael Behringer

## Related Projects

- **ng-md2html** - Content Lab Angular application source
- **content-lab-server** - Portable Node.js server distribution

## Version

1.0.0

## Additional Resources

- [Electron Documentation](https://www.electronjs.org/docs)
- [electron-builder Documentation](https://www.electron.build/)
- [Content Lab Documentation](../ng-md2html/README.md)
- [Monaco Editor Fixes](../ng-md2html/docs/MONACO-EDITOR-FIXES.md)
