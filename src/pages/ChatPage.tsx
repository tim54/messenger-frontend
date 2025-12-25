import React, { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import type { RootState } from '../store'
import { clearAuth } from '../store'
import { api } from '../lib/api'
import SockJS from 'sockjs-client'
import { Client } from '@stomp/stompjs'

interface Conversation {
    conversationId: string
    name?: string
    // Add other properties based on your API response
}

export default function ChatPage() {
    const token = useSelector((s:RootState)=>s.auth.token)
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
    const [messages, setMessages] = useState<any[]>([])
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const [text, setText] = useState('')
    const [connected, setConnected] = useState(false)
    const [loading, setLoading] = useState(true)
    const clientRef = useRef<Client | null>(null)

    // Fetch conversations on mount
    useEffect(() => {
        if (!token) return

        const fetchConversations = async () => {
            try {
                setLoading(true)
                const data = await api.getConversations(token)
                setConversations(data)
                // Auto-select first conversation if available
                if (data.length > 0 && !selectedConversation) {
                    setSelectedConversation(data[0].conversationId)
                }
            } catch (error) {
                console.error('Failed to fetch conversations:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchConversations()
    }, [token])

    // Load messages and setup WebSocket when conversation is selected
    useEffect(() => {
        console.debug('ChatPage useEffect: token =', token, 'selectedConversation =', selectedConversation)
        if (!token || !selectedConversation) return

        // Fetch messages for selected conversation
        api.messages(token, selectedConversation).then(setMessages).catch(console.error)

        const sock = new SockJS('http://localhost:8080/ws')
        const client = new Client({
            webSocketFactory: ()=>sock as any,
            connectHeaders: { Authorization: `Bearer ${token}` },
            debug: (str) => {
                console.log(new Date(), str);
            },
        })
        client.onConnect = () => {
            console.log('STOMP: Connected')
            setConnected(true)
            client.subscribe(`/topic/chat.${selectedConversation}`, (msg) => {
                const body = JSON.parse(msg.body)
                setMessages(prev => [body, ...prev])
            })
        }

        client.onStompError = (frame) => {
            console.error('Broker reported error: ' + frame.headers['message']);
            console.error('Additional details: ' + frame.body);
            setConnected(false);
        };

        client.onWebSocketClose = () => {
            console.log('STOMP: Connection closed');
            setConnected(false);
        }

        client.activate()
        clientRef.current = client
        return () => { client.deactivate() }
    }, [token, selectedConversation])

    const send = async () => {
        console.debug('ChatPage send: token =', token)
        if (!token || !selectedConversation) return
        const m = await api.sendMessage(token, selectedConversation, text)
        setText('')
    }

    const handleLogout = () => {
        dispatch(clearAuth())
        navigate('/login')
    }

    const handleCreateConversation = async () => {
        if (!token) return
        try {
            const newConv = await api.createConversation(token, 'New Conversation')
            // Refresh the conversations list
            const data = await api.getConversations(token)
            setConversations(data)
            setSelectedConversation(newConv.conversationId)
        } catch (error) {
            console.error('Failed to create conversation:', error)
        }
    }

    const handleDeleteConversation = async (conversationId: string, e: React.MouseEvent) => {
        e.stopPropagation() // Prevent selecting the conversation when clicking delete
        if (!token) return
        try {
            await api.deleteConversation(token, conversationId)
            // Refresh the conversations list
            const data = await api.getConversations(token)
            setConversations(data)
            // If the deleted conversation was selected, clear selection
            if (selectedConversation === conversationId) {
                setSelectedConversation(data.length > 0 ? data[0].conversationId : null)
            }
        } catch (error) {
            console.error('Failed to delete conversation:', error)
        }
    }

    if (loading) {
        return (
            <div className="max-w-3xl mx-auto p-4">
                <div className="flex justify-center items-center h-screen">
                    <p className="text-gray-500">Loading conversations...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-5xl mx-auto p-4 flex gap-4 h-screen">
            {/* Conversations sidebar */}
            <div className="w-64 bg-white rounded-xl shadow p-4 overflow-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="font-semibold">Conversations</h2>
                    <button className="text-xs underline" onClick={handleLogout}>Logout</button>
                </div>
                <button
                    onClick={handleCreateConversation}
                    className="w-full bg-black text-white px-4 py-2 rounded-lg mb-4 hover:bg-gray-800 transition"
                >
                    + New Conversation
                </button>
                {conversations.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center mt-8">No conversations yet</p>
                ) : (
                    <div className="space-y-2">
                        {conversations.map(conv => (
                            <div
                                key={conv.conversationId}
                                className={`flex items-center gap-2 p-3 rounded-lg transition ${
                                    selectedConversation === conv.conversationId
                                        ? 'bg-black text-white'
                                        : 'bg-gray-100 hover:bg-gray-200'
                                }`}
                            >
                                <button
                                    onClick={() => setSelectedConversation(conv.conversationId)}
                                    className="flex-1 text-left"
                                >
                                    <div className="font-medium truncate">
                                        {conv.name || `Conversation ${conv.conversationId.slice(0, 8)}`}
                                    </div>
                                </button>
                                <button
                                    onClick={(e) => handleDeleteConversation(conv.conversationId, e)}
                                    className={`text-xs px-2 py-1 rounded hover:bg-red-500 hover:text-white transition ${
                                        selectedConversation === conv.conversationId
                                            ? 'text-white'
                                            : 'text-gray-500'
                                    }`}
                                    title="Delete conversation"
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Chat area */}
            <div className="flex-1 flex flex-col">
                <div className="flex justify-between mb-4">
                    <h1 className="text-xl font-semibold">Chat</h1>
                </div>

                {!selectedConversation ? (
                    <div className="flex-1 flex items-center justify-center bg-white rounded-xl shadow">
                        <p className="text-gray-500">Select a conversation to start chatting</p>
                    </div>
                ) : (
                    <>
                        <div className="bg-white rounded-xl shadow p-4 flex-1 overflow-auto flex flex-col-reverse">
                            {messages.map(m => (
                                <div key={m.id} className="p-2">
                                    <span className="text-gray-500 text-xs">{m.senderId}</span>
                                    <div className="">{m.content}</div>
                                </div>
                            ))}
                        </div>
                        <div className="flex gap-2 mt-3">
                            <input
                                className="border rounded flex-1 p-2"
                                value={text}
                                onChange={e=>setText(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && send()}
                                placeholder="Type a message..."
                            />
                            <button
                                className="bg-black text-white px-4 py-2 rounded disabled:bg-gray-400"
                                onClick={send}
                                disabled={!connected || !text.trim()}
                            >
                                Send
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}