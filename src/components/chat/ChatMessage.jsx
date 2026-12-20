import { useState, useEffect, useRef } from 'react';

import {
    Bot,
    User,
    Volume2,
    VolumeX,
    Copy,
    Check,
    FileText,
    FileSpreadsheet,
    FileImage,
    File,
    AlertCircle
} from 'lucide-react';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { formatDate } from '../../utils/formatDate';

// Extract plain text from React elements
function extractText(children) {

    if (
        typeof children === 'string' ||
        typeof children === 'number'
    ) {
        return String(children);
    }

    if (Array.isArray(children)) {
        return children.map(extractText).join('');
    }

    if (children?.props?.children !== undefined) {
        return extractText(children.props.children);
    }

    return '';
}

// Code block with copy functionality
function CodeBlock({ children }) {

    const [copied, setCopied] = useState(false);

    const codeText = extractText(children);

    const handleCopyCode = async () => {

        try {

            await navigator.clipboard.writeText(codeText);

            setCopied(true);

            setTimeout(() => {
                setCopied(false);
            }, 2000);

        } catch (error) {

            console.error('Failed to copy code:', error);
            alert('Unable to copy code. Please try again.');

        }
    };

    return (
        <div className="relative group my-3">

            <button
                type="button"
                onClick={handleCopyCode}
                title="Copy code"
                className="absolute top-2 right-2 z-10
                    flex items-center gap-1.5
                    px-2 py-1 rounded-md text-xs
                    bg-slate-800 border border-slate-600
                    text-slate-300 hover:text-cyan-300
                    hover:border-cyan-400/50 transition-all"
            >
                {copied ? (
                    <>
                        <Check size={14} />
                        Copied
                    </>
                ) : (
                    <>
                        <Copy size={14} />
                        Copy code
                    </>
                )}
            </button>

            <pre className="fx-mono bg-[#03060f] text-slate-100
                border border-cyan-400/15 rounded-lg
                p-4 pt-10 overflow-x-auto fx-scroll m-0">
                {children}
            </pre>

        </div>
    );
}

// Get attachment icon
function getAttachmentIcon(fileName) {

    const extension = fileName.split('.').pop()?.toLowerCase();

    if (extension === 'pdf') {
        return FileText;
    }

    if (['xlsx', 'xls'].includes(extension)) {
        return FileSpreadsheet;
    }

    if (['png', 'jpg', 'jpeg'].includes(extension)) {
        return FileImage;
    }

    return File;
}

function ChatMessage({ message, onEdit }) {

    const isUser = message.role === 'USER';

    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isCopied, setIsCopied] = useState(false);

    const utteranceRef = useRef(null);

    // Support old and new image message formats
    const imageList = message.imageUrls?.length
        ? message.imageUrls
        : message.imageUrl
            ? [{ url: message.imageUrl, name: 'Uploaded image' }]
            : [];

    // Copy complete message
    const handleCopyMessage = async () => {

        try {

            await navigator.clipboard.writeText(
                message.content || ''
            );

            setIsCopied(true);

            setTimeout(() => {
                setIsCopied(false);
            }, 2000);

        } catch (error) {

            console.error('Failed to copy message:', error);
            alert('Unable to copy message. Please try again.');

        }
    };

    // Text-to-Speech
    const handleSpeak = () => {

        if (!('speechSynthesis' in window)) {
            alert('Text-to-Speech is not supported in this browser.');
            return;
        }

        if (isSpeaking) {

            window.speechSynthesis.cancel();

            setIsSpeaking(false);
            utteranceRef.current = null;

            return;
        }

        window.speechSynthesis.cancel();

        const readableText = (message.content || '')
            .replace(/```[\s\S]*?```/g, ' Code block omitted. ')
            .replace(/`([^`]+)`/g, '$1')
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
            .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
            .replace(/#{1,6}\s/g, '')
            .replace(/(\*\*|__)(.*?)\1/g, '$2')
            .replace(/(\*|_)(.*?)\1/g, '$2')
            .replace(/~~(.*?)~~/g, '$1')
            .replace(/^\s*[-*+]\s/gm, '')
            .replace(/^\s*\d+\.\s/gm, '')
            .replace(/\|/g, ' ')
            .replace(/---+/g, ' ')
            .trim();

        if (!readableText) return;

        const utterance = new SpeechSynthesisUtterance(readableText);

        utterance.lang = 'en-IN';
        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.volume = 1;

        utterance.onstart = () => {
            setIsSpeaking(true);
        };

        utterance.onend = () => {
            setIsSpeaking(false);
            utteranceRef.current = null;
        };

        utterance.onerror = (event) => {

            console.error('Text-to-Speech error:', event.error);

            setIsSpeaking(false);
            utteranceRef.current = null;

        };

        utteranceRef.current = utterance;

        window.speechSynthesis.speak(utterance);
    };

    // Stop speech when component is removed
    useEffect(() => {

        return () => {

            if (
                utteranceRef.current &&
                'speechSynthesis' in window
            ) {
                window.speechSynthesis.cancel();
            }

        };

    }, []);

    return (
        <div
            className={`flex gap-3 w-full mb-6 ${
                isUser ? 'justify-end' : 'justify-start'
            }`}
        >

            {/* AI Avatar */}
            {!isUser && (
                <div className="w-9 h-9 rounded-xl
                    bg-cyan-400/10 border border-cyan-400/30
                    shadow-[0_0_16px_rgba(34,211,238,0.25)]
                    flex items-center justify-center shrink-0">

                    <Bot size={19} className="text-cyan-300" />

                </div>
            )}

            {/* Message Content */}
            <div
                className={`max-w-[80%] min-w-0 ${
                    isUser ? 'items-end' : 'items-start'
                } flex flex-col`}
            >

                <div
                    className={`px-4 py-3 text-sm leading-7 max-w-full ${
                        isUser
                            ? 'fx-accent text-white rounded-2xl rounded-br-sm shadow-[0_6px_28px_rgba(99,102,241,0.35)]'
                            : 'fx-glass text-slate-200 rounded-2xl rounded-bl-sm border-l-2 !border-l-cyan-400/60'
                    }`}
                >

                    {/* Multiple Uploaded Images */}
                    {isUser && imageList.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">

                            {imageList.map((image, index) => (

                                <div
                                    key={`${image.name}-${index}`}
                                    className="overflow-hidden rounded-lg
                                        border border-white/20"
                                >
                                    <img
                                        src={image.url}
                                        alt={image.name || 'Uploaded image'}
                                        className="max-w-full w-auto
                                            max-h-72 object-contain"
                                    />
                                </div>

                            ))}

                        </div>
                    )}

                    {/* PDF and Excel Attachments */}
                    {isUser && message.attachments?.length > 0 && (
                        <div className="flex flex-col gap-2 mb-3">

                            {message.attachments.map((fileName, index) => {

                                const Icon = getAttachmentIcon(fileName);

                                return (
                                    <div
                                        key={`${fileName}-${index}`}
                                        className="flex items-center gap-2
                                            bg-black/15 border border-white/15
                                            rounded-lg px-3 py-2"
                                    >
                                        <Icon size={20} />

                                        <span className="text-xs break-all">
                                            {fileName}
                                        </span>

                                    </div>
                                );

                            })}

                        </div>
                    )}

                    {/* User Message */}
                    {isUser ? (

                        message.content && (
                            <p className="whitespace-pre-wrap">
                                {message.content}
                            </p>
                        )

                    ) : (

                        /* AI Markdown Message */
                        <div
                            className="prose prose-sm prose-invert max-w-none
                                prose-headings:text-slate-100
                                prose-strong:text-white
                                prose-pre:bg-transparent
                                prose-pre:p-0
                                prose-code:text-cyan-300
                                prose-a:text-cyan-300
                                hover:prose-a:text-cyan-200
                                prose-table:border-collapse
                                prose-th:border
                                prose-th:border-slate-600/60
                                prose-th:p-2
                                prose-th:bg-white/5
                                prose-td:border
                                prose-td:border-slate-600/60
                                prose-td:p-2"
                        >

                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{

                                    // Code block with copy button
                                    pre: ({ children }) => (
                                        <CodeBlock>
                                            {children}
                                        </CodeBlock>
                                    ),

                                    // Inline and block code styling
                                    code: ({ className, children, ...props }) => {

                                        const isBlock =
                                            className?.startsWith('language-') ||
                                            String(children).includes('\n');

                                        return (
                                            <code
                                                className={
                                                    isBlock
                                                        ? 'fx-mono text-cyan-100 text-sm bg-transparent p-0'
                                                        : 'fx-mono bg-cyan-400/10 text-cyan-300 px-1.5 py-0.5 rounded'
                                                }
                                                {...props}
                                            >
                                                {children}
                                            </code>
                                        );
                                    }

                                }}
                            >
                                {message.content}
                            </ReactMarkdown>

                        </div>

                    )}

                </div>

                {/* User Actions: Edit */}
                {isUser && message.content && !message.failed && onEdit && (
                    <div className="flex items-center gap-1 mt-2 justify-end">
                        <button
                            type="button"
                            onClick={() => onEdit(message)}
                            className="text-xs px-2 py-1 rounded-md text-slate-500 hover:text-cyan-300 hover:bg-cyan-400/10 transition-colors"
                            title="Edit message"
                        >
                            Edit
                        </button>
                    </div>
                )}

                {/* AI Actions: Read aloud + Copy */}
                {!isUser && message.content && (
                    <div className="flex items-center gap-1 mt-2">

                        <button
                            type="button"
                            onClick={handleSpeak}
                            className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-md transition-colors ${
                                isSpeaking
                                    ? 'text-cyan-300 bg-cyan-400/10'
                                    : 'text-slate-500 hover:text-cyan-300 hover:bg-cyan-400/10'
                            }`}
                            title={isSpeaking ? 'Stop speaking' : 'Read response aloud'}
                        >
                            {isSpeaking ? (
                                <>
                                    <VolumeX size={16} />
                                    Stop speaking
                                </>
                            ) : (
                                <>
                                    <Volume2 size={16} />
                                    Read aloud
                                </>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={handleCopyMessage}
                            className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-md transition-colors ${
                                isCopied
                                    ? 'text-emerald-400 bg-emerald-400/10'
                                    : 'text-slate-500 hover:text-cyan-300 hover:bg-cyan-400/10'
                            }`}
                            title="Copy response"
                        >
                            {isCopied ? (
                                <>
                                    <Check size={16} />
                                    Copied
                                </>
                            ) : (
                                <>
                                    <Copy size={16} />
                                    Copy
                                </>
                            )}
                        </button>

                    </div>
                )}

                <div className="flex items-center gap-2 mt-1 px-1">
                    {message.createdAt && (
                        <span className="fx-mono text-[11px] text-slate-500">
                            {formatDate(message.createdAt)}
                        </span>
                    )}
                    {message.failed && (
                        <span className="flex items-center gap-1 text-[11px] text-rose-400">
                            <AlertCircle size={12} />
                            Failed to send
                        </span>
                    )}
                </div>

            </div>

            {/* User Avatar */}
            {isUser && (
                <div className="w-9 h-9 rounded-xl
                    bg-white/5 border border-slate-600/50
                    flex items-center justify-center shrink-0">

                    <User size={18} className="text-slate-300" />

                </div>
            )}

        </div>
    );
}

export default ChatMessage;