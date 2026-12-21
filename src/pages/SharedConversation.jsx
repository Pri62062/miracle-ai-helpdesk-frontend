import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Share2, AlertCircle } from 'lucide-react';

import ChatMessage from '../components/chat/ChatMessage';
import { decodeShareHash } from '../utils/shareLink';

import '../components/chat/futuristic.css';

// Public, read-only page that opens a link created with the Share button
function SharedConversationPage() {

    const [conversation, setConversation] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            setLoading(true);
            setError('');

            try {
                const result = await decodeShareHash(window.location.hash);

                if (!cancelled) {
                    setConversation(result);
                }
            } catch (err) {
                console.error('Unable to open shared conversation:', err);

                if (!cancelled) {
                    setConversation(null);
                    setError(
                        err?.message ||
                        'This share link is invalid or incomplete.'
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        load();

        window.addEventListener('hashchange', load);

        return () => {
            cancelled = true;
            window.removeEventListener('hashchange', load);
        };
    }, []);

    return (
        <main className="fx-root fx-bg min-h-screen flex flex-col">

            <header className="fx-glass h-16 border-x-0 border-t-0
                px-6 flex items-center justify-between shrink-0">

                <div className="flex items-center gap-3 min-w-0">

                    <div className="w-9 h-9 rounded-xl
                        bg-cyan-400/10 border border-cyan-400/30
                        shadow-[0_0_16px_rgba(34,211,238,0.25)]
                        flex items-center justify-center shrink-0">

                        <Bot size={20} className="text-cyan-300" />
                    </div>

                    <div className="min-w-0">
                        <h1 className="text-sm font-semibold text-slate-100 truncate">
                            {conversation?.title || 'Shared Conversation'}
                        </h1>

                        <p className="flex items-center gap-1.5 text-xs text-cyan-300">
                            <Share2 size={12} />
                            Shared conversation (read only)
                        </p>
                    </div>

                </div>

                <Link
                    to="/login"
                    className="text-xs font-medium text-cyan-300
                        hover:text-cyan-200 transition-colors shrink-0"
                >
                    Open AI Helpdesk
                </Link>

            </header>

            <div className="fx-scroll flex-1 overflow-y-auto px-6 py-6">

                {loading && (
                    <p className="text-center text-sm text-slate-400 mt-10">
                        Loading conversation...
                    </p>
                )}

                {!loading && error && (
                    <div className="max-w-md mx-auto mt-10 rounded-xl
                        border border-rose-500/30 bg-rose-500/10 px-4 py-3">

                        <p className="flex items-start gap-2 text-sm text-rose-300" role="alert">
                            <AlertCircle size={16} className="shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </p>
                    </div>
                )}

                {!loading && conversation && (
                    <div className="max-w-4xl mx-auto">
                        {conversation.messages.map((message) => (
                            <ChatMessage key={message.id} message={message} />
                        ))}
                    </div>
                )}

            </div>

        </main>
    );
}

export default SharedConversationPage;