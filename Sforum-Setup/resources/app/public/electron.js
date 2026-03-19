const { app, BrowserWindow, Menu, ipcMain } = require('electron');
const path = require('path');

const isDev = !app.isPackaged;
let mainWindow;
let db = null;

// Initialize database
function setupDatabase() {
    try {
        // Use JSON database (works everywhere without native modules)
        const { initDatabase, dbApi, getDbPath } = require('./database-json');
        db = initDatabase();

        console.log('Database path:', getDbPath());

        // Expose database API through IPC
        ipcMain.handle('db:getUser', (_, id) => dbApi.getUser(id));
        ipcMain.handle('db:getUserByEmail', (_, email) => dbApi.getUserByEmail(email));
        ipcMain.handle('db:createUser', (_, user) => dbApi.createUser(user));
        ipcMain.handle('db:updateUser', (_, id, updates) => dbApi.updateUser(id, updates));
        ipcMain.handle('db:getAllUsers', () => dbApi.getAllUsers());

        ipcMain.handle('db:getAllPosts', () => dbApi.getAllPosts());
        ipcMain.handle('db:getPost', (_, id) => dbApi.getPost(id));
        ipcMain.handle('db:getPostsByCategory', (_, category) => dbApi.getPostsByCategory(category));
        ipcMain.handle('db:createPost', (_, post) => dbApi.createPost(post));
        ipcMain.handle('db:updatePost', (_, id, updates) => dbApi.updatePost(id, updates));
        ipcMain.handle('db:deletePost', (_, id) => dbApi.deletePost(id));
        ipcMain.handle('db:incrementViews', (_, id) => dbApi.incrementViews(id));

        ipcMain.handle('db:addComment', (_, comment) => dbApi.addComment(comment));
        ipcMain.handle('db:deleteComment', (_, id) => dbApi.deleteComment(id));

        ipcMain.handle('db:getReactions', (_, postId) => dbApi.getReactions(postId));
        ipcMain.handle('db:getUserReaction', (_, postId, userId) => dbApi.getUserReaction(postId, userId));
        ipcMain.handle('db:addReaction', (_, reaction) => dbApi.addReaction(reaction));
        ipcMain.handle('db:removeReaction', (_, postId, userId) => dbApi.removeReaction(postId, userId));
        ipcMain.handle('db:getReactionCounts', (_, postId) => dbApi.getReactionCounts(postId));

        ipcMain.handle('db:getConversations', () => dbApi.getConversations());
        ipcMain.handle('db:saveConversations', (_, conversations) => dbApi.saveConversations(conversations));
        ipcMain.handle('db:getMessages', (_, u1, u2) => dbApi.getMessages(u1, u2));
        ipcMain.handle('db:sendMessage', (_, msg) => dbApi.sendMessage(msg));

        ipcMain.handle('db:searchPosts', (_, query) => dbApi.searchPosts(query));

        ipcMain.handle('db:getSetting', (_, key) => dbApi.getSetting(key));
        ipcMain.handle('db:setSetting', (_, key, value) => dbApi.setSetting(key, value));

        ipcMain.handle('db:getDbPath', () => getDbPath());

        console.log('Database setup complete');
    } catch (error) {
        console.error('Database setup failed:', error);
    }
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1000,
        minHeight: 700,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        },
        icon: path.join(__dirname, 'icon.png'),
        title: 'Sforum - Diễn đàn học tập sinh viên'
    });

    // Load app - use localhost in dev mode
    const startUrl = isDev
        ? 'http://localhost:3000'
        : `file://${path.join(__dirname, '../build/index.html')}`;
    mainWindow.loadURL(startUrl);

    // Create menu
    const template = [
        {
            label: 'File',
            submenu: [
                { label: 'Trang chủ', accelerator: 'CmdOrCtrl+H', click: () => mainWindow.webContents.send('navigate', '/') },
                { type: 'separator' },
                { label: 'Thoát', accelerator: 'CmdOrCtrl+Q', click: () => app.quit() }
            ]
        },
        {
            label: 'Chỉnh sửa',
            submenu: [
                { role: 'undo', label: 'Hoàn tác' },
                { role: 'redo', label: 'Làm lại' },
                { type: 'separator' },
                { role: 'cut', label: 'Cắt' },
                { role: 'copy', label: 'Sao chép' },
                { role: 'paste', label: 'Dán' }
            ]
        },
        {
            label: 'Xem',
            submenu: [
                { role: 'reload', label: 'Tải lại' },
                { role: 'toggleDevTools', label: 'Developer Tools' },
                { type: 'separator' },
                { role: 'zoomIn', label: 'Phóng to' },
                { role: 'zoomOut', label: 'Thu nhỏ' },
                { role: 'resetZoom', label: 'Kích thước gốc' }
            ]
        },
        {
            label: 'Trợ giúp',
            submenu: [
                { label: 'Về Sforum', click: () => mainWindow.webContents.send('show-about') },
                { label: 'Hướng dẫn sử dụng', click: () => mainWindow.webContents.send('show-help') }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(() => {
    setupDatabase();
    createWindow();
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});
