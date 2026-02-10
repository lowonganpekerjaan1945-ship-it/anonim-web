import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import MenfessForm from './components/MenfessForm';
import MenfessFeed from './components/MenfessFeed';
import ChatRoom from './components/ChatRoom';
import { Link } from 'react-router-dom';
import { useState } from 'react';

// Home Page
function HomePage() {
    return (
        <div className="min-h-screen pt-24 pb-12 px-4">
            {/* Background Orbs */}
            <div className="orb orb-1"></div>
            <div className="orb orb-2"></div>
            <div className="orb orb-3"></div>

            <div className="max-w-6xl mx-auto">
                {/* Hero Section */}
                <div className="text-center mb-16 animate-fade-in">
                    <h1 className="text-5xl md:text-7xl font-bold mb-6">
                        Share Your <span className="gradient-text">Secrets</span>
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
                        A safe space to share your anonymous confessions and connect with others
                        through real-time chat. Your identity stays hidden. Your voice is heard.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/confess" className="btn-primary text-white">
                            Make a Confession
                        </Link>
                        <Link to="/chat" className="btn-secondary text-white">
                            Join Chat Room
                        </Link>
                    </div>
                </div>

                {/* Features */}
                <div className="grid md:grid-cols-3 gap-6 mb-16">
                    <div className="card group">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500/20 to-purple-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                            <svg className="w-7 h-7 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold mb-2">100% Anonymous</h3>
                        <p className="text-gray-400">No registration required. Share your thoughts without revealing your identity.</p>
                    </div>

                    <div className="card group">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500/20 to-rose-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                            <svg className="w-7 h-7 text-pink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold mb-2">Real-time Chat</h3>
                        <p className="text-gray-400">Connect instantly with others in anonymous chat rooms. Messages sync in real-time.</p>
                    </div>

                    <div className="card group">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                            <svg className="w-7 h-7 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold mb-2">Safe & Moderated</h3>
                        <p className="text-gray-400">Built-in content filtering to keep the community respectful and safe.</p>
                    </div>
                </div>

                {/* Recent Confessions */}
                <div>
                    <h2 className="text-3xl font-bold mb-8 text-center">Recent Confessions</h2>
                    <MenfessFeed limit={6} />
                </div>
            </div>
        </div>
    )
}

// Confess Page
function ConfessPage() {
    const [refreshKey, setRefreshKey] = useState(0)

    const handleNewPost = () => {
        setRefreshKey(prev => prev + 1)
    }

    return (
        <div className="min-h-screen pt-24 pb-12 px-4">
            <div className="orb orb-1"></div>
            <div className="orb orb-2"></div>

            <div className="max-w-4xl mx-auto">
                <div className="text-center mb-12 animate-fade-in">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4">
                        Share Your <span className="gradient-text">Confession</span>
                    </h1>
                    <p className="text-gray-400 text-lg">
                        Get it off your chest. Your secret is safe here.
                    </p>
                </div>

                <div className="mb-12">
                    <MenfessForm onSuccess={handleNewPost} />
                </div>

                <div>
                    <h2 className="text-2xl font-bold mb-6">All Confessions</h2>
                    <MenfessFeed key={refreshKey} />
                </div>
            </div>
        </div>
    )
}

// Chat Page
function ChatPage() {
    return (
        <div className="min-h-screen pt-20 pb-4 px-4">
            <div className="orb orb-1"></div>
            <div className="orb orb-2"></div>

            <div className="max-w-4xl mx-auto h-[calc(100vh-6rem)]">
                <ChatRoom />
            </div>
        </div>
    )
}

// Main App
function App() {
    return (
        <Router>
            <div className="min-h-screen">
                <Navbar />
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/confess" element={<ConfessPage />} />
                    <Route path="/chat" element={<ChatPage />} />
                </Routes>
            </div>
        </Router>
    )
}

export default App
