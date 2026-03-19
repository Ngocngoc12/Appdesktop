import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Forum from './pages/Forum';
import PostDetail from './pages/PostDetail';
import CreatePost from './pages/CreatePost';
import Profile from './pages/Profile';
import Study from './pages/Study';
import StudyRooms from './pages/StudyRooms';
import Messages from './pages/Messages';
import Login from './pages/Login';
import Register from './pages/Register';
import VideoCall from './pages/VideoCall';
import AIChat from './components/AIChat';
import { AuthProvider } from './context/AuthContext';
import { ForumProvider } from './context/ForumContext';
import './App.css';

function App() {
    return (
        <AuthProvider>
            <ForumProvider>
                <Router>
                    <Routes>
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/video-call" element={<VideoCall />} />
                        <Route path="/" element={<Layout />}>
                            <Route index element={<Home />} />
                            <Route path="forum" element={<Forum />} />
                            <Route path="forum/:category" element={<Forum />} />
                            <Route path="post/:id" element={<PostDetail />} />
                            <Route path="create-post" element={<CreatePost />} />
                            <Route path="profile" element={<Profile />} />
                            <Route path="profile/:userId" element={<Profile />} />
                            <Route path="study" element={<Study />} />
                            <Route path="study-rooms" element={<StudyRooms />} />
                            <Route path="messages" element={<Messages />} />
                        </Route>
                    </Routes>
                    <AIChat />
                </Router>
            </ForumProvider>
        </AuthProvider>
    );
}

export default App;
