import { useState, useEffect } from 'react'
import axios from 'axios'

function MenfessFeed({ limit }) {
    const [posts, setPosts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [page, setPage] = useState(1)
    const [hasMore, setHasMore] = useState(true)

    const fetchPosts = async (pageNum = 1) => {
        try {
            setLoading(true)
            const response = await axios.get('/api/menfess', {
                params: {
                    page: pageNum,
                    limit: limit || 20
                }
            })

            if (response.data.success) {
                const newPosts = response.data.data

                if (pageNum === 1) {
                    setPosts(newPosts)
                } else {
                    setPosts(prev => [...prev, ...newPosts])
                }

                setHasMore(pageNum < response.data.pagination.totalPages)
            }
        } catch (err) {
            setError('Failed to load confessions. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchPosts(1)
    }, [limit])

    const loadMore = () => {
        const nextPage = page + 1
        setPage(nextPage)
        fetchPosts(nextPage)
    }

    const formatTime = (timestamp) => {
        const date = new Date(timestamp)
        const now = new Date()
        const diff = now - date

        const minutes = Math.floor(diff / 60000)
        const hours = Math.floor(diff / 3600000)
        const days = Math.floor(diff / 86400000)

        if (minutes < 1) return 'Just now'
        if (minutes < 60) return `${minutes}m ago`
        if (hours < 24) return `${hours}h ago`
        if (days < 7) return `${days}d ago`

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
        })
    }

    if (loading && posts.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12">
                <div className="spinner mb-4"></div>
                <p className="text-gray-400">Loading confessions...</p>
            </div>
        )
    }

    if (error && posts.length === 0) {
        return (
            <div className="card text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
                    <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <p className="text-red-400 mb-4">{error}</p>
                <button
                    onClick={() => fetchPosts(1)}
                    className="btn-secondary text-white"
                >
                    Try Again
                </button>
            </div>
        )
    }

    if (posts.length === 0) {
        return (
            <div className="card text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary-500/10 flex items-center justify-center">
                    <svg className="w-8 h-8 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                </div>
                <h3 className="text-lg font-semibold mb-2">No confessions yet</h3>
                <p className="text-gray-400">Be the first one to share a secret!</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {posts.map((post, index) => (
                <article
                    key={post.id}
                    className="card animate-slide-in"
                    style={{ animationDelay: `${index * 0.05}s` }}
                >
                    <div className="flex items-start gap-4">
                        {/* Avatar */}
                        <div className="flex-shrink-0">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500/30 to-purple-500/30 flex items-center justify-center">
                                <svg className="w-5 h-5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="font-semibold text-white">Anonymous</span>
                                <span className="text-gray-500">•</span>
                                <time className="text-sm text-gray-500">{formatTime(post.timestamp)}</time>
                            </div>

                            <p className="text-gray-300 whitespace-pre-wrap break-words leading-relaxed">
                                {post.content}
                            </p>

                            {/* Actions */}
                            <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-700/50">
                                <button className="flex items-center gap-2 text-gray-500 hover:text-pink-400 transition-colors duration-200">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                    </svg>
                                    <span className="text-sm">Support</span>
                                </button>

                                <button className="flex items-center gap-2 text-gray-500 hover:text-primary-400 transition-colors duration-200">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                    </svg>
                                    <span className="text-sm">Share</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </article>
            ))}

            {/* Load More Button */}
            {hasMore && !limit && (
                <div className="text-center pt-4">
                    <button
                        onClick={loadMore}
                        disabled={loading}
                        className="btn-secondary text-white"
                    >
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Loading...
                            </span>
                        ) : (
                            'Load More'
                        )}
                    </button>
                </div>
            )}
        </div>
    )
}

export default MenfessFeed
