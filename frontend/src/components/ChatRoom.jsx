import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000', {
    transports: ['websocket', 'polling'],
    withCredentials: true
});

const ChatRoom = () => {
    const [messages, setMessages] = useState([]);
    const [currentMessage, setCurrentMessage] = useState('');
    const [roomId, setRoomId] = useState('');
    const [showJoinModal, setShowJoinModal] = useState(true);
    const [userId, setUserId] = useState('');
    const [userCount, setUserCount] = useState(0);
    const [roomInput, setRoomInput] = useState('');
    const [roomPassword, setRoomPassword] = useState('');
    const [error, setError] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [typingUser, setTypingUser] = useState('');

    // Auto-scroll to bottom
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        socket.on('receive_message', (data) => {
            setMessages((prev) => [...prev, data]);
        });

        socket.on('user_joined', (data) => {
            setUserCount(data.userCount);
            setMessages((prev) => [...prev, {
                type: 'system',
                content: 'User joined the room',
                timestamp: new Date().toISOString()
            }]);
        });

        socket.on('user_left', (data) => {
            setUserCount(data.userCount);
            setMessages((prev) => [...prev, {
                type: 'system',
                content: 'User left the room',
                timestamp: new Date().toISOString()
            }]);
        });

        socket.on('room_info', (data) => {
            setUserId(data.userId);
            setRoomId(data.roomId);
            setUserCount(data.userCount);
            setShowJoinModal(false);
            setError('');
        });

        // Chat History listener
        socket.on('load_history', (history) => {
            setMessages(history);
        });

        socket.on('user_typing', (data) => {
            setTypingUser('Someone is typing...');
            setTimeout(() => setTypingUser(''), 3000);
        });

        socket.on('error', (data) => {
            setError(data.message);
        });

        return () => {
            socket.off('receive_message');
            socket.off('user_joined');
            socket.off('user_left');
            socket.off('room_info');
            socket.off('load_history');
            socket.off('user_typing');
            socket.off('error');
        };
    }, []);

    const joinRoom = (e) => {
        e.preventDefault();
        setError(''); // Clear previous errors
        if (roomInput.trim()) {
            console.log('Attempting to join room:', roomInput, 'with password:', roomPassword ? '***' : 'none');
            socket.emit('join_room', { roomId: roomInput, password: roomPassword || null });
        }
    };

    const sendMessage = (e) => {
        e.preventDefault();
        if (currentMessage.trim() && roomId) {
            const messageData = {
                roomId,
                message: currentMessage,
            };

            socket.emit('send_message', messageData);
            setCurrentMessage('');
            socket.emit('stop_typing', roomId);
        }
    };

    const handleTyping = (e) => {
        setCurrentMessage(e.target.value);
        if (!isTyping) {
            setIsTyping(true);
            socket.emit('typing', roomId);
        }

        // Debounce stopping typing
        const timeoutId = setTimeout(() => {
            setIsTyping(false);
            socket.emit('stop_typing', roomId);
        }, 1000);

        return () => clearTimeout(timeoutId);
    };

    if (showJoinModal) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="bg-gray-800 p-8 rounded-2xl shadow-xl border border-gray-700 w-full max-w-md animate-fade-in">
                    <h2 className="text-2xl font-bold mb-6 text-center">Join Chat Room</h2>
                    {error && (
                        <div className="bg-red-500/10 border border-red-500 text-red-500 rounded p-3 mb-4 text-sm">
                            {error}
                        </div>
                    )}
                    <form onSubmit={joinRoom} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Room Name</label>
                            <input
                                type="text"
                                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
                                placeholder="e.g. secret-garden"
                                value={roomInput}
                                onChange={(e) => setRoomInput(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">Room Password (Optional)</label>
                            <input
                                type="password"
                                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
                                placeholder="Leave empty for public room"
                                value={roomPassword}
                                onChange={(e) => setRoomPassword(e.target.value)}
                            />
                            <p className="text-xs text-gray-500 mt-1">Only required if the room was created with a password.</p>
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-3 rounded-lg transition-all transform hover:scale-[1.02]"
                        >
                            Join Room
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 shadow-2xl">
            {/* Chat Header */}
            <div className="bg-gray-800 p-4 border-b border-gray-700 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                    <div>
                        <h3 className="font-bold text-white">#{roomId}</h3>
                        <p className="text-xs text-gray-400">{userCount} online</p>
                    </div>
                </div>
                <button
                    onClick={() => setShowJoinModal(true)}
                    className="text-gray-400 hover:text-white transition-colors"
                >
                    Leave
                </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                {messages.map((msg, index) => {
                    if (msg.type === 'system') {
                        return (
                            <div key={index} className="flex justify-center my-4">
                                <span className="bg-gray-800/50 text-gray-400 text-xs py-1 px-3 rounded-full">
                                    {msg.content}
                                </span>
                            </div>
                        );
                    }

                    const isMyMessage = msg.userId === userId;

                    return (
                        <div
                            key={index}
                            className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[80%] rounded-2xl px-4 py-3 ${isMyMessage
                                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-tr-none'
                                    : 'bg-gray-800 text-gray-200 rounded-tl-none'
                                    }`}
                            >
                                <p className="break-words">{msg.content}</p>
                                <p className={`text-[10px] mt-1 ${isMyMessage ? 'text-purple-200' : 'text-gray-500'} text-right`}>
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Typing Indicator */}
            {typingUser && (
                <div className="px-4 py-2 text-xs text-gray-400 italic">
                    {typingUser}
                </div>
            )}

            {/* Input Area */}
            <form onSubmit={sendMessage} className="p-4 bg-gray-800 border-t border-gray-700">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={currentMessage}
                        onChange={handleTyping}
                        className="flex-1 bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-purple-500 transition-colors"
                        placeholder="Type a message..."
                    />
                    <button
                        type="submit"
                        disabled={!currentMessage.trim()}
                        className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 rounded-xl font-bold transition-colors"
                    >
                        Send
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ChatRoom;
