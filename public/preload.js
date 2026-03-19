const { contextBridge, ipcRenderer } = require('electron');

// Expose database API to renderer
contextBridge.exposeInMainWorld('electronAPI', {
    // Users
    getUser: (id) => ipcRenderer.invoke('db:getUser', id),
    getUserByEmail: (email) => ipcRenderer.invoke('db:getUserByEmail', email),
    createUser: (user) => ipcRenderer.invoke('db:createUser', user),
    updateUser: (id, updates) => ipcRenderer.invoke('db:updateUser', id, updates),
    getAllUsers: () => ipcRenderer.invoke('db:getAllUsers'),

    // Posts
    getAllPosts: () => ipcRenderer.invoke('db:getAllPosts'),
    getPost: (id) => ipcRenderer.invoke('db:getPost', id),
    getPostsByCategory: (category) => ipcRenderer.invoke('db:getPostsByCategory', category),
    createPost: (post) => ipcRenderer.invoke('db:createPost', post),
    updatePost: (id, updates) => ipcRenderer.invoke('db:updatePost', id, updates),
    deletePost: (id) => ipcRenderer.invoke('db:deletePost', id),
    incrementViews: (id) => ipcRenderer.invoke('db:incrementViews', id),

    // Comments
    addComment: (comment) => ipcRenderer.invoke('db:addComment', comment),
    deleteComment: (id) => ipcRenderer.invoke('db:deleteComment', id),

    // Reactions
    getReactions: (postId) => ipcRenderer.invoke('db:getReactions', postId),
    getUserReaction: (postId, userId) => ipcRenderer.invoke('db:getUserReaction', postId, userId),
    addReaction: (reaction) => ipcRenderer.invoke('db:addReaction', reaction),
    removeReaction: (postId, userId) => ipcRenderer.invoke('db:removeReaction', postId, userId),
    getReactionCounts: (postId) => ipcRenderer.invoke('db:getReactionCounts', postId),

    // Conversations & Messages
    getConversations: () => ipcRenderer.invoke('db:getConversations'),
    saveConversations: (conversations) => ipcRenderer.invoke('db:saveConversations', conversations),
    getMessages: (u1, u2) => ipcRenderer.invoke('db:getMessages', u1, u2),
    sendMessage: (msg) => ipcRenderer.invoke('db:sendMessage', msg),

    // Search
    searchPosts: (query) => ipcRenderer.invoke('db:searchPosts', query),

    // Settings
    getSetting: (key) => ipcRenderer.invoke('db:getSetting', key),
    setSetting: (key, value) => ipcRenderer.invoke('db:setSetting', key, value),

    // Debug
    getDbPath: () => ipcRenderer.invoke('db:getDbPath'),
});
