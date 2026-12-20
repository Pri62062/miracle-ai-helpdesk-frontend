
import { useState, useEffect, useRef } from 'react';

import {
    Bot,
    Sparkles,
    Share2,
    Check
} from 'lucide-react';

import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';

import './futuristic.css';

function ChatWindow({
    conversation,
    messages,
    selectedModel,
    onModelChange,
    onSendMessage,
    onStop,
    isSending
}) {

    const messagesEndRef = useRef(null);

    const [isCopied, setIsCopied] = useState(false);
    const [isSharing, setIsSharing] = useState(false);
    const [editingMessage, setEditingMessage] = useState(null);
    const [lastConversationId, setLastConversationId] = useState(conversation?.id);

    if (conversation?.id !== lastConversationId) {
        setLastConversationId(conversation?.id);
        if (editingMessage !== null) {
            setEditingMessage(null);
        }
    }

    // Automatically scroll to the latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'end'
        });
    }, [messages, isSending, conversation?.id]);

    // Generate complete conversation history
    const getConversationText = () => {

        const conversationTitle =
            conversation?.title || 'New Conversation';

        const conversationHistory = messages.map((message) => {

            const role =
                message.role === 'USER'
                    ? 'You'
                    : 'AI Assistant';

            const content = message.content || '';

            const hasImages =
                Boolean(message.imageUrl) ||
                Boolean(message.imageUrls?.length);

            const hasAttachments =
                Boolean(message.attachments?.length);

            const attachmentDetails = [];

            if (hasImages) {
                attachmentDetails.push('[Image attachment]');
            }

            if (hasAttachments) {
                attachmentDetails.push(
                    `[Attachments: ${message.attachments.join(', ')}]`
                );
            }

            const attachmentText =
                attachmentDetails.join('\n');

            return [
                `${role}:`,
                content,
                attachmentText
            ].filter(Boolean).join('\n');

        }).join('\n\n--------------------------------\n\n');

        return `
${conversationTitle}

AI Helpdesk Conversation

${conversationHistory}
        `.trim();
    };

    // Share or copy conversation
    const handleShareConversation = async () => {

        if (!messages || messages.length === 0) {
            alert('There are no messages to share.');
            return;
        }

        const shareText = getConversationText();

        const shareData = {
            title: conversation?.title || 'AI Helpdesk Conversation',
            text: shareText
        };

        setIsSharing(true);

        try {

            if (navigator.share) {

                try {
                    await navigator.share(shareData);
                    return;

                } catch (error) {

                    if (error.name === 'AbortError') {
                        return;
                    }

                    console.error(
                        'Native sharing failed:',
                        error
                    );
                }
            }

            // Clipboard fallback
            await navigator.clipboard.writeText(shareText);

            setIsCopied(true);

            setTimeout(() => {
                setIsCopied(false);
            }, 2500);

        } catch (error) {

            console.error(
                'Failed to share conversation:',
                error
            );

            alert(
                'Unable to share conversation. Please try again.'
            );

        } finally {
            setIsSharing(false);
        }
    };

    return (
        <main className="fx-root fx-bg flex-1 h-screen flex flex-col">

            {/* Chat Header */}
            <header className="fx-glass h-16 border-x-0 border-t-0
                px-6 flex items-center justify-between shrink-0">

                <div className="flex items-center gap-3 min-w-0">

                    <div className="w-9 h-9 rounded-xl
                        bg-cyan-400/10 border border-cyan-400/30
                        shadow-[0_0_16px_rgba(34,211,238,0.25)]
                        flex items-center justify-center shrink-0">

                        <Bot
                            size={20}
                            className="text-cyan-300"
                        />

                    </div>

                    <div className="min-w-0">

                        <h2 className="text-sm font-semibold
                            text-slate-100 truncate">

                            {conversation?.title || 'New Conversation'}

                        </h2>

                        <p className="flex items-center gap-1.5
                            text-xs text-emerald-400">

                            <span className="w-1.5 h-1.5 rounded-full
                                bg-emerald-400
                                shadow-[0_0_8px_rgba(52,211,153,0.9)]" />

                            AI Assistant

                        </p>

                    </div>

                </div>

                {/* Header Actions */}
                <div className="flex items-center gap-3 shrink-0">

                    <button
                        type="button"
                        onClick={handleShareConversation}
                        disabled={messages.length === 0 || isSharing}
                        title="Share conversation"
                        className="flex items-center gap-2
                            px-3 py-2 rounded-lg
                            border border-cyan-400/20
                            bg-cyan-400/5
                            text-cyan-300 text-xs font-medium
                            hover:bg-cyan-400/15
                            hover:border-cyan-400/40
                            disabled:opacity-40
                            disabled:cursor-not-allowed
                            transition-all"
                    >

                        {isCopied ? (
                            <>
                                <Check size={16} />
                                Copied
                            </>
                        ) : (
                            <>
                                <Share2 size={16} />
                                Share
                            </>
                        )}

                    </button>

                </div>

            </header>

            {/* Messages Area */}
            <div className="fx-scroll flex-1 overflow-y-auto
                px-6 py-6">

                {messages.length === 0 ? (

                    <div className="h-full flex flex-col
                        items-center justify-center text-center">

                        <div className="relative w-24 h-24
                            flex items-center justify-center mb-8">

                            <span className="fx-ring absolute inset-0
                                rounded-full border border-cyan-400/50" />

                            <span className="fx-ring-delay absolute inset-0
                                rounded-full border border-violet-400/50" />

                            <div className="fx-accent fx-accent-glow
                                w-16 h-16 rounded-2xl rotate-45
                                flex items-center justify-center">

                                <Sparkles
                                    size={30}
                                    className="text-white -rotate-45"
                                />

                            </div>

                        </div>

                        <h2 className="text-3xl font-semibold
                            tracking-tight text-slate-50">

                            How can I help you today?

                        </h2>

                        <p className="text-sm text-slate-400 mt-3
                            max-w-md leading-6">

                            Ask me about technical issues,
                            software installation, IT support,
                            or anything else you need help with.
                            You can also upload PDFs, Excel files,
                            and images for analysis.

                        </p>

                    </div>

                ) : (

                    <div className="max-w-4xl mx-auto">

                        {messages.map((message) => (

                            <ChatMessage
                                key={message.id}
                                message={message}
                                onEdit={(msg) => {
                                    if (isSending) return;
                                    setEditingMessage({ id: msg.id, content: msg.content || '' });
                                }}
                            />

                        ))}

                        {/* AI Loading Indicator */}
                        {isSending && (

                            <div className="flex items-center gap-3 mb-6">

                                <div className="w-9 h-9 rounded-xl
                                    bg-cyan-400/10 border border-cyan-400/30
                                    shadow-[0_0_16px_rgba(34,211,238,0.25)]
                                    flex items-center justify-center">

                                    <Bot
                                        size={19}
                                        className="text-cyan-300"
                                    />

                                </div>

                                <div className="fx-glass rounded-2xl px-4 py-3">

                                    <div className="flex gap-1.5">

                                        <span className="w-2 h-2
                                            bg-cyan-400 rounded-full
                                            animate-bounce
                                            shadow-[0_0_8px_rgba(34,211,238,0.8)]" />

                                        <span className="w-2 h-2
                                            bg-indigo-400 rounded-full
                                            animate-bounce
                                            [animation-delay:150ms]" />

                                        <span className="w-2 h-2
                                            bg-violet-400 rounded-full
                                            animate-bounce
                                            [animation-delay:300ms]" />

                                    </div>

                                </div>

                            </div>

                        )}

                        <div ref={messagesEndRef} />

                    </div>

                )}

            </div>

            {/* Message Input */}
            <div className="px-6 pb-5 pt-2 shrink-0">

                <div className="max-w-4xl mx-auto">

                                        <ChatInput
                        key={editingMessage ? `edit-${editingMessage.id}` : `input-${conversation?.id || 'new'}`}
                        onSendMessage={async (msg, files, opts) => {
                            const ok = await onSendMessage(msg, files, opts);
                            if (ok) setEditingMessage(null);
                        }}
                        onStop={onStop}
                        isLoading={isSending}
                        selectedModel={selectedModel}
                        onModelChange={onModelChange}
                        editingMessage={editingMessage}
                        onCancelEdit={() => setEditingMessage(null)}
                    />

                    <p className="text-center text-xs
                        text-slate-500 mt-3">

                        AI can make mistakes.
                        Please verify important information.

                    </p>

                </div>

            </div>

        </main>
    );
}

export default ChatWindow;
