import { useState, useEffect, useRef } from 'react';

import {
    Bot,
    Sparkles,
    Share2,
    Check,
    Copy,
    Link2,
    X,
    AlertCircle
} from 'lucide-react';

import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';

import {
    createShareLink as buildConversationLink,
    LONG_LINK_WARNING_LENGTH
} from '../../utils/shareLink';

import './futuristic.css';

// Safely read an attachment name (string or object)
function getAttachmentName(attachment) {
    if (typeof attachment === 'string') {
        return attachment;
    }

    return (
        attachment?.fileName ||
        attachment?.filename ||
        attachment?.originalFileName ||
        attachment?.originalFilename ||
        attachment?.name ||
        'Attachment'
    );
}

// Copy text with a fallback for browsers without the Clipboard API
async function copyToClipboard(text) {
    if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return;
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();

    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);

    if (!ok) {
        throw new Error('Copy command failed.');
    }
}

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

    const [editingMessage, setEditingMessage] = useState(null);
    const [lastConversationId, setLastConversationId] = useState(conversation?.id);

    // Share dialog state
    const [isShareOpen, setIsShareOpen] = useState(false);
    const [shareLink, setShareLink] = useState('');
    const [isCreatingLink, setIsCreatingLink] = useState(false);
    const [shareError, setShareError] = useState('');
    const [linkCopied, setLinkCopied] = useState(false);
    const [textCopied, setTextCopied] = useState(false);

    if (conversation?.id !== lastConversationId) {
        setLastConversationId(conversation?.id);

        if (editingMessage !== null) {
            setEditingMessage(null);
        }

        // A share link belongs to one conversation only
        setIsShareOpen(false);
        setShareLink('');
        setShareError('');
    }

    // Automatically scroll to the latest message
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'end'
        });
    }, [messages, isSending, conversation?.id]);

    // Close share dialog with the Escape key
    useEffect(() => {
        if (!isShareOpen) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setIsShareOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isShareOpen]);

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
                    `[Attachments: ${message.attachments
                        .map(getAttachmentName)
                        .join(', ')}]`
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

    // Generate the share link in the browser (no backend needed)
    const createShareLink = async () => {

        setIsCreatingLink(true);
        setShareError('');
        setShareLink('');

        try {
            const link = await buildConversationLink(
                conversation,
                messages
            );

            setShareLink(link);

        } catch (error) {
            console.error('Failed to create share link:', error);

            setShareError(
                error?.message ||
                'Unable to create a share link. Please try again.'
            );

        } finally {
            setIsCreatingLink(false);
        }
    };

    // Open the share dialog and generate the link
    const handleOpenShare = () => {

        if (!messages || messages.length === 0) {
            alert('There are no messages to share.');
            return;
        }

        setIsShareOpen(true);
        setLinkCopied(false);
        setTextCopied(false);

        createShareLink();
    };

    const handleCopyLink = async () => {
        if (!shareLink) return;

        try {
            await copyToClipboard(shareLink);

            setLinkCopied(true);

            setTimeout(() => {
                setLinkCopied(false);
            }, 2500);

        } catch (error) {
            console.error('Failed to copy link:', error);
            alert('Unable to copy the link. Please copy it manually.');
        }
    };

    const handleCopyText = async () => {
        try {
            await copyToClipboard(getConversationText());

            setTextCopied(true);

            setTimeout(() => {
                setTextCopied(false);
            }, 2500);

        } catch (error) {
            console.error('Failed to copy conversation:', error);
            alert('Unable to copy the conversation. Please try again.');
        }
    };

    // Native share sheet (mobile and some desktop browsers)
    const handleNativeShare = async () => {
        if (!navigator.share) return;

        try {
            await navigator.share({
                title: conversation?.title || 'AI Helpdesk Conversation',
                text: 'AI Helpdesk conversation',
                url: shareLink
            });

        } catch (error) {
            if (error.name !== 'AbortError') {
                console.error('Native sharing failed:', error);
            }
        }
    };

    const dialogButtonClass = `flex items-center justify-center gap-2
        px-3 py-2 rounded-lg text-xs font-medium
        border border-cyan-400/20 bg-cyan-400/5 text-cyan-300
        hover:bg-cyan-400/15 hover:border-cyan-400/40
        disabled:opacity-40 disabled:cursor-not-allowed
        transition-all`;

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
                        onClick={handleOpenShare}
                        disabled={messages.length === 0}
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

                        <Share2 size={16} />
                        Share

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

            {/* Share Dialog */}
            {isShareOpen && (

                <div
                    className="fixed inset-0 z-50 flex items-center
                        justify-center px-4 bg-black/60 backdrop-blur-sm"
                    onClick={() => setIsShareOpen(false)}
                    role="presentation"
                >

                    <div
                        className="fx-glass w-full max-w-md rounded-2xl p-5"
                        onClick={(event) => event.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="share-dialog-title"
                    >

                        <div className="flex items-start justify-between gap-3 mb-4">

                            <div className="min-w-0">

                                <h3
                                    id="share-dialog-title"
                                    className="text-base font-semibold text-slate-50"
                                >
                                    Share conversation
                                </h3>

                                <p className="text-xs text-slate-400 mt-1 truncate">
                                    {conversation?.title || 'New Conversation'}
                                </p>

                            </div>

                            <button
                                type="button"
                                onClick={() => setIsShareOpen(false)}
                                title="Close"
                                className="text-slate-400 hover:text-cyan-300
                                    transition-colors shrink-0"
                            >
                                <X size={18} />
                            </button>

                        </div>

                        {/* Share link */}
                        <label className="block text-xs font-medium
                            text-slate-300 mb-1.5">
                            Share link
                        </label>

                        {isCreatingLink && (
                            <div className="flex items-center gap-2 text-xs
                                text-slate-400 py-2.5">
                                <span className="w-4 h-4 border-2 border-cyan-300/30
                                    border-t-cyan-300 rounded-full animate-spin" />
                                Creating share link...
                            </div>
                        )}

                        {!isCreatingLink && shareError && (
                            <div className="rounded-xl border border-rose-500/30
                                bg-rose-500/10 px-3 py-2.5">

                                <p className="flex items-start gap-2 text-xs
                                    text-rose-300" role="alert">
                                    <AlertCircle size={15} className="shrink-0 mt-px" />
                                    <span>{shareError}</span>
                                </p>

                                <button
                                    type="button"
                                    onClick={createShareLink}
                                    className="mt-2 text-xs font-medium
                                        text-cyan-300 hover:text-cyan-200"
                                >
                                    Try again
                                </button>

                            </div>
                        )}

                        {!isCreatingLink && shareLink && (
                            <div className="flex items-center gap-2">

                                <input
                                    type="text"
                                    readOnly
                                    value={shareLink}
                                    onFocus={(event) => event.target.select()}
                                    className="flex-1 min-w-0 bg-[#03060f]/70
                                        border border-slate-700/70 rounded-lg
                                        px-3 py-2 text-xs text-slate-200
                                        outline-none focus:border-cyan-400"
                                />

                                <button
                                    type="button"
                                    onClick={handleCopyLink}
                                    className={dialogButtonClass}
                                >
                                    {linkCopied ? (
                                        <>
                                            <Check size={15} />
                                            Copied
                                        </>
                                    ) : (
                                        <>
                                            <Link2 size={15} />
                                            Copy link
                                        </>
                                    )}
                                </button>

                            </div>
                        )}

                        {/* Other ways to share */}
                        <div className="mt-4 pt-4 border-t border-slate-700/40
                            flex flex-wrap gap-2">

                            <button
                                type="button"
                                onClick={handleCopyText}
                                className={dialogButtonClass}
                            >
                                {textCopied ? (
                                    <>
                                        <Check size={15} />
                                        Copied
                                    </>
                                ) : (
                                    <>
                                        <Copy size={15} />
                                        Copy conversation text
                                    </>
                                )}
                            </button>

                            {Boolean(shareLink) && Boolean(navigator.share) && (
                                <button
                                    type="button"
                                    onClick={handleNativeShare}
                                    className={dialogButtonClass}
                                >
                                    <Share2 size={15} />
                                    Share via...
                                </button>
                            )}

                        </div>

                        <p className="text-[11px] text-slate-500 mt-3 leading-5">
                            Anyone with the link can view this conversation.
                            The link contains the messages up to now, so open
                            Share again to include newer messages. Uploaded
                            files and images are shown by name only.
                        </p>

                        {shareLink.length > LONG_LINK_WARNING_LENGTH && (
                            <p className="text-[11px] text-amber-300 mt-2 leading-5">
                                This link is very long and may not open in some
                                chat apps. For long conversations, use "Copy
                                conversation text" instead.
                            </p>
                        )}

                    </div>

                </div>

            )}

        </main>
    );
}

export default ChatWindow;