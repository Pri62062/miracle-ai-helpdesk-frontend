
import { useEffect, useState } from 'react';

import {
    MessageSquare,
    Plus,
    PanelLeftClose,
    PanelLeftOpen,
    User
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import authService from '../../services/authService';

import ConversationItem from './ConversationItem';

import './futuristic.css';

function ChatSidebar({
    conversations = [],
    activeConversationId,
    onNewChat,
    onSelectConversation,
    onDeleteConversation,
    isLoading,
    isOpen = true,
    onToggle
}) {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);

    // Load logged-in user only when sidebar mounts
    useEffect(() => {
        let isMounted = true;

        const loadUser = async () => {
            try {
                const userData = await authService.me();

                if (isMounted) {
                    setUser(userData);
                }
            } catch (error) {
                console.error('Failed to load user details:', error);
            }
        };

        loadUser();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleLogout = async () => {
        try {
            await authService.logout();
        } catch (error) {
            console.error('Logout failed:', error);
        } finally {
            navigate('/login', { replace: true });
        }
    };

    const displayName =
        user?.fullName ||
        user?.full_name ||
        user?.name ||
        user?.email ||
        'User';

    // Collapsed sidebar
    if (!isOpen) {
        return (
            <aside className="fx-root fx-sidebar w-16 h-screen flex flex-col items-center py-4 gap-3 shrink-0">
                <button
                    type="button"
                    onClick={onToggle}
                    title="Open sidebar"
                    className="p-2.5 rounded-xl text-slate-300 hover:text-cyan-300 hover:bg-cyan-400/10 transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                    <PanelLeftOpen size={22} />
                </button>

                <button
                    type="button"
                    onClick={onNewChat}
                    title="New chat"
                    className="fx-accent fx-accent-glow w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all duration-300 hover:brightness-110 active:scale-95"
                >
                    <Plus size={20} />
                </button>
            </aside>
        );
    }

    return (
        <aside className="fx-root fx-sidebar w-72 h-screen flex flex-col shrink-0 transition-all duration-300 ease-in-out">

            {/* Logo + collapse toggle */}
            <div className="px-4 py-5 border-b border-slate-700/40 flex items-center justify-between gap-2">

                <div className="bg-white rounded-2xl px-3 py-2 shadow-[0_0_28px_rgba(34,211,238,0.15)] min-w-0">
                    <img
                        src="/miracle-logo-light.png"
                        alt="Miracle Software Systems Logo"
                        className="h-11 w-auto max-w-full object-contain block"
                    />
                </div>

                <button
                    type="button"
                    onClick={onToggle}
                    title="Close sidebar"
                    className="p-2 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-cyan-400/10 transition-all duration-300 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                    <PanelLeftClose size={20} />
                </button>
            </div>

            {/* New Conversation Button */}
            <div className="p-4">
                <button
                    type="button"
                    onClick={onNewChat}
                    className="fx-accent fx-accent-glow w-full flex items-center justify-center gap-2 text-white rounded-xl py-3 px-4 text-sm font-medium transition-all duration-300 hover:brightness-110 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                >
                    <Plus size={18} />
                    New Chat
                </button>
            </div>

            {/* Conversation History */}
            <div className="fx-scroll flex-1 overflow-y-auto px-3 pb-4">

                <div className="flex items-center justify-between px-2 mb-3">
                    <h2 className="text-xs font-medium tracking-wide text-slate-400">
                        Recent conversations
                    </h2>

                    <MessageSquare
                        size={15}
                        className="text-slate-500"
                    />
                </div>

                {isLoading ? (
                    <p className="text-sm text-slate-400 text-center py-6 animate-pulse">
                        Loading conversations...
                    </p>
                ) : conversations.length === 0 ? (
                    <div className="text-center py-8 px-3">
                        <MessageSquare
                            size={28}
                            className="mx-auto text-slate-600 mb-2"
                        />

                        <p className="text-sm text-slate-300">
                            No conversations yet
                        </p>

                        <p className="text-xs text-slate-500 mt-1">
                            Start a new chat to begin.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-1">
                        {conversations.map((conversation) => (
                            <ConversationItem
                                key={conversation.id}
                                conversation={conversation}
                                isActive={
                                    activeConversationId === conversation.id
                                }
                                onSelect={onSelectConversation}
                                onDelete={onDeleteConversation}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Logged-in User + Logout */}
            <div className="border-t border-slate-700/40 p-4">

                <div className="flex items-center gap-3 mb-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-cyan-400/10 border border-cyan-400/30 flex items-center justify-center shrink-0">
                        <User size={20} className="text-cyan-300" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="text-xs text-slate-400">
                            Logged in as
                        </p>

                        <p className="text-sm font-semibold text-slate-100 truncate">
                            {displayName}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full fx-accent fx-accent-glow text-white rounded-xl py-2.5 text-sm font-medium transition-all duration-300 hover:brightness-110 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                >
                    Logout
                </button>
            </div>

            {/* Application Name */}
            <div className="border-t border-slate-700/40 px-4 py-4">
                <div className="flex items-center justify-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] shrink-0" />

                    <p className="text-xs font-semibold text-slate-200 whitespace-nowrap">
                        AI Helpdesk and Personal Assistant
                    </p>
                </div>
            </div>

        </aside>
    );
}

export default ChatSidebar;
