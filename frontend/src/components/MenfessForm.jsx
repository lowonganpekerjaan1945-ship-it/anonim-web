import { useState } from 'react'
import axios from 'axios'

function MenfessForm({ onSuccess }) {
    const [content, setContent] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    const maxLength = 5000

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!content.trim()) {
            setError('Please write something to confess!')
            return
        }

        setIsSubmitting(true)
        setError('')
        setSuccess(false)

        try {
            const response = await axios.post('/api/menfess', {
                content: content.trim()
            })

            if (response.data.success) {
                setSuccess(true)
                setContent('')
                if (onSuccess) {
                    onSuccess()
                }

                // Clear success message after 3 seconds
                setTimeout(() => setSuccess(false), 3000)
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to submit confession. Please try again.')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="card animate-slide-in">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                </div>
                <div>
                    <h3 className="font-semibold text-white">Anonymous</h3>
                    <p className="text-sm text-gray-400">Your identity is hidden</p>
                </div>
            </div>

            {/* Textarea */}
            <div className="relative mb-4">
                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="What's on your mind? Share your secret confession here..."
                    className="input-field min-h-[150px] resize-none"
                    maxLength={maxLength}
                    disabled={isSubmitting}
                />
                <div className="absolute bottom-3 right-3 text-sm text-gray-500">
                    {content.length}/{maxLength}
                </div>
            </div>

            {/* Error Message */}
            {error && (
                <div className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center gap-3 animate-slide-in">
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{error}</span>
                </div>
            )}

            {/* Success Message */}
            {success && (
                <div className="mb-4 p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 flex items-center gap-3 animate-slide-in">
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Your confession has been shared anonymously!</span>
                </div>
            )}

            {/* Submit Button */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <span>End-to-end anonymous</span>
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting || !content.trim()}
                    className="btn-primary text-white disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2"
                >
                    {isSubmitting ? (
                        <>
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            <span>Posting...</span>
                        </>
                    ) : (
                        <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                            </svg>
                            <span>Confess</span>
                        </>
                    )}
                </button>
            </div>
        </form>
    )
}

export default MenfessForm
