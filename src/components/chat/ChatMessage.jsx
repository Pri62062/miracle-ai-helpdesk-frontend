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
    AlertCircle,
    Pencil
} from 'lucide-react';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { formatDate } from '../../utils/formatDate';
import api from '../../services/api';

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

// Safely extract attachment filename
function getAttachmentName(attachment) {
    if (typeof attachment === 'string') {
        return attachment;
    }

    if (attachment && typeof attachment === 'object') {
        const name =
            attachment.fileName ||
            attachment.filename ||
            attachment.originalFileName ||
            attachment.originalFilename ||
            attachment.name;

        if (typeof name === 'string') {
            return name;
        }
    }

    return 'Attachment';
}

// Get attachment icon safely
function getAttachmentIcon(fileName) {
    const safeFileName =
        typeof fileName === 'string'
            ? fileName
            : 'Attachment';

    const extension = safeFileName
        .split('.')
        .pop()
        ?.toLowerCase();

    if (extension === 'pdf') {
        return FileText;
    }

    if (['xlsx', 'xls', 'csv'].includes(extension)) {
        return FileSpreadsheet;
    }

    if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(extension)) {
        return FileImage;
    }

    return File;
}

function ChatMessage({ message, onEdit }) {
    const isUser = message.role === 'USER';

    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isCopied, setIsCopied] = useState(false);

    // Loaded backend images
    const [loadedImages, setLoadedImages] = useState({});

    // Track image loading failures
    const [failedImages, setFailedImages] = useState({});

    const utteranceRef = useRef(null);

    // Support old and new image message formats
    const imageList =
        Array.isArray(message.imageUrls) && message.imageUrls.length
            ? message.imageUrls
            : message.imageUrl
                ? [{ url: message.imageUrl, name: 'Uploaded image' }]
                : [];

    // Safely handle attachments
    const attachments = Array.isArray(message.attachments)
        ? message.attachments
        : [];

    // Separate images and other attachments
    const imageAttachments = attachments.filter(
        attachment =>
            typeof attachment?.contentType === 'string' &&
            attachment.contentType.startsWith('image/')
    );

    const otherAttachments = attachments.filter(
        attachment =>
            !(
                typeof attachment?.contentType === 'string' &&
                attachment.contentType.startsWith('image/')
            )
    );

    // Timestamp
    const timestamp =
        message.createdAt ||
        message.timestamp ||
        message.createdDate;

    /*
     * Load uploaded images from backend.
     *
     * The backend returns URLs such as:
     * /chat/attachments/10/0
     *
     * Axios sends the authentication cookie and
     * retrieves the image as a Blob.
     */
    useEffect(() => {
        let cancelled = false;

        const objectUrls = [];

        const loadImages = async () => {
            if (!isUser || imageAttachments.length === 0) {
                setLoadedImages({});
                setFailedImages({});
                return;
            }

            setLoadedImages({});
            setFailedImages({});

            const results = await Promise.all(
                imageAttachments.map(async (attachment) => {
                    try {
                        if (!attachment.url) {
                            throw new Error(
                                'Attachment URL is missing.'
                            );
                        }

                        const response = await api.get(
                            attachment.url,
                            {
                                responseType: 'blob'
                            }
                        );

                        const objectUrl = URL.createObjectURL(
                            response.data
                        );

                        objectUrls.push(objectUrl);

                        return {
                            index: attachment.index,
                            url: objectUrl,
                            failed: false
                        };
                    } catch (error) {
                        console.error(
                            'Unable to load uploaded image:',
                            attachment.fileName,
                            error
                        );

                        return {
                            index: attachment.index,
                            url: null,
                            failed: true
                        };
                    }
                })
            );

            if (cancelled) {
                return;
            }

            const imageMap = {};
            const failedMap = {};

            results.forEach(result => {
                if (result.failed) {
                    failedMap[result.index] = true;
                } else {
                    imageMap[result.index] = result.url;
                }
            });

            setLoadedImages(imageMap);
            setFailedImages(failedMap);
        };

        loadImages();

        return () => {
            cancelled = true;

            objectUrls.forEach(url => {
                URL.revokeObjectURL(url);
            });
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [message.id, message.attachments, isUser]);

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
            alert(
                'Text-to-Speech is not supported in this browser.'
            );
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
            .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
            .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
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

        const utterance = new SpeechSynthesisUtterance(
            readableText
        );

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
            console.error(
                'Text-to-Speech error:',
                event.error
            );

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

    const actionButtonClass = `flex items-center gap-1 px-2 py-1 rounded-md
        text-xs text-slate-400 hover:text-cyan-300
        hover:bg-white/5 transition-all`;

    return (
        <div
            className={`group flex gap-3 w-full mb-6 ${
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
                    {/* Error banner */}
                    {!isUser && message.isError && (
                        <div className="flex items-center gap-2 mb-2
                            text-red-300 text-xs">

                            <AlertCircle
                                size={16}
                                className="shrink-0"
                            />

                            <span>
                                Something went wrong with this response.
                            </span>
                        </div>
                    )}

                    {/* Legacy Uploaded Images */}
                    {isUser && imageList.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                            {imageList.map((image, index) => {
                                const imageUrl =
                                    typeof image === 'string'
                                        ? image
                                        : image?.url || image?.imageUrl;

                                const imageName =
                                    typeof image === 'object'
                                        ? image?.name ||
                                            image?.fileName ||
                                            'Uploaded image'
                                        : 'Uploaded image';

                                if (!imageUrl) return null;

                                return (
                                    <div
                                        key={`${imageName}-${index}`}
                                        className="overflow-hidden rounded-lg
                                            border border-white/20"
                                    >
                                        <img
                                            src={imageUrl}
                                            alt={imageName}
                                            className="max-w-full w-auto
                                                max-h-72 object-contain"
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Backend Uploaded Images */}
                    {isUser && imageAttachments.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                            {imageAttachments.map((attachment, index) => {
                                const attachmentIndex =
                                    attachment.index ?? index;

                                const imageUrl =
                                    loadedImages[attachmentIndex];

                                const hasFailed =
                                    failedImages[attachmentIndex];

                                return (
                                    <div
                                        key={`${attachment.fileName}-${attachmentIndex}`}
                                        className="overflow-hidden rounded-lg
                                            border border-white/20"
                                    >
                                        {imageUrl ? (
                                            <img
                                                src={imageUrl}
                                                alt={
                                                    attachment.fileName ||
                                                    'Uploaded image'
                                                }
                                                className="max-w-full w-auto
                                                    max-h-72 object-contain"
                                            />
                                        ) : hasFailed ? (
                                            <div className="px-4 py-5
                                                text-xs text-red-300">
                                                <div className="flex items-center gap-2">
                                                    <AlertCircle size={15} />
                                                    <span>
                                                        Unable to load {
                                                            attachment.fileName
                                                        }
                                                    </span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="px-4 py-5
                                                text-xs text-slate-400">
                                                Loading {
                                                    attachment.fileName
                                                }...
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* PDF, Excel and Other Attachments */}
                    {isUser && otherAttachments.length > 0 && (
                        <div className="flex flex-col gap-2 mb-3">
                            {otherAttachments.map((attachment, index) => {
                                const fileName =
                                    getAttachmentName(attachment);

                                const Icon =
                                    getAttachmentIcon(fileName);

                                return (
                                    <div
                                        key={`${fileName}-${index}`}
                                        className="flex items-center gap-2
                                            bg-black/15 border border-white/15
                                            rounded-lg px-3 py-2"
                                    >
                                        <Icon
                                            size={20}
                                            className="shrink-0"
                                        />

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

                                    // Inline code vs. block code
                                    code: ({ inline, className, children, ...props }) => {
                                        const isBlock =
                                            !inline &&
                                            (/language-/.test(className || '') ||
                                                String(children).includes('\n'));

                                        if (isBlock) {
                                            return (
                                                <code
                                                    className={className}
                                                    {...props}
                                                >
                                                    {children}
                                                </code>
                                            );
                                        }

                                        return (
                                            <code
                                                className="fx-mono px-1.5 py-0.5 rounded
                                                    bg-white/10 text-cyan-300 text-[0.85em]
                                                    before:content-none after:content-none"
                                                {...props}
                                            >
                                                {children}
                                            </code>
                                        );
                                    },

                                    // Open links in a new tab safely
                                    a: ({ children, href, ...props }) => (
                                        <a
                                            href={href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            {...props}
                                        >
                                            {children}
                                        </a>
                                    ),

                                    // Tables
                                    table: ({ children }) => (
                                        <div className="fx-scroll overflow-x-auto my-3
                                            rounded-lg border border-slate-600/50">
                                            <table className="w-full border-collapse
                                                text-left text-[13px] m-0">
                                                {children}
                                            </table>
                                        </div>
                                    ),

                                    thead: ({ children }) => (
                                        <thead className="bg-white/5">
                                            {children}
                                        </thead>
                                    ),

                                    tbody: ({ children }) => (
                                        <tbody className="[&_tr:last-child_td]:border-b-0">
                                            {children}
                                        </tbody>
                                    ),

                                    tr: ({ children }) => (
                                        <tr className="hover:bg-white/[0.03] transition-colors">
                                            {children}
                                        </tr>
                                    ),

                                    th: ({ children }) => (
                                        <th className="px-3 py-2.5 font-semibold
                                            text-slate-100 whitespace-nowrap
                                            border-b border-slate-600/60">
                                            {children}
                                        </th>
                                    ),

                                    td: ({ children }) => (
                                        <td className="px-3 py-2.5 align-top
                                            text-slate-200
                                            border-b border-slate-700/50">
                                            {children}
                                        </td>
                                    ),

                                    // Text blocks
                                    p: ({ children }) => (
                                        <p className="my-2 leading-7 first:mt-0 last:mb-0">
                                            {children}
                                        </p>
                                    ),

                                    ul: ({ children }) => (
                                        <ul className="my-2 pl-5 list-disc space-y-1
                                            marker:text-cyan-400/70">
                                            {children}
                                        </ul>
                                    ),

                                    ol: ({ children }) => (
                                        <ol className="my-2 pl-5 list-decimal space-y-1
                                            marker:text-cyan-400/70">
                                            {children}
                                        </ol>
                                    ),

                                    li: ({ children }) => (
                                        <li className="leading-7 pl-1">
                                            {children}
                                        </li>
                                    ),

                                    h1: ({ children }) => (
                                        <h1 className="text-lg font-semibold text-slate-50 mt-4 mb-2">
                                            {children}
                                        </h1>
                                    ),

                                    h2: ({ children }) => (
                                        <h2 className="text-base font-semibold text-slate-50 mt-4 mb-2">
                                            {children}
                                        </h2>
                                    ),

                                    h3: ({ children }) => (
                                        <h3 className="text-sm font-semibold text-slate-100 mt-3 mb-1.5">
                                            {children}
                                        </h3>
                                    ),

                                    blockquote: ({ children }) => (
                                        <blockquote className="my-3 pl-4 border-l-2
                                            border-cyan-400/40 text-slate-300 italic">
                                            {children}
                                        </blockquote>
                                    ),

                                    hr: () => (
                                        <hr className="my-4 border-slate-700/60" />
                                    )
                                }}
                            >
                                {message.content || ''}
                            </ReactMarkdown>
                        </div>
                    )}
                </div>

                {/* Actions + Timestamp */}
                <div
                    className={`flex items-center gap-1 mt-1.5 px-1
                        ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                >
                    {timestamp && (
                        <span className="text-[11px] text-slate-500 mx-1">
                            {formatDate(timestamp)}
                        </span>
                    )}

                    <button
                        type="button"
                        onClick={handleCopyMessage}
                        title="Copy message"
                        className={actionButtonClass}
                    >
                        {isCopied ? (
                            <>
                                <Check size={13} />
                                Copied
                            </>
                        ) : (
                            <>
                                <Copy size={13} />
                                Copy
                            </>
                        )}
                    </button>

                    {!isUser && (
                        <button
                            type="button"
                            onClick={handleSpeak}
                            title={isSpeaking ? 'Stop reading' : 'Read aloud'}
                            className={actionButtonClass}
                        >
                            {isSpeaking ? (
                                <>
                                    <VolumeX size={13} />
                                    Stop
                                </>
                            ) : (
                                <>
                                    <Volume2 size={13} />
                                    Listen
                                </>
                            )}
                        </button>
                    )}

                    {isUser && typeof onEdit === 'function' && (
                        <button
                            type="button"
                            onClick={() => onEdit(message)}
                            title="Edit message"
                            className={actionButtonClass}
                        >
                            <Pencil size={13} />
                            Edit
                        </button>
                    )}
                </div>
            </div>

            {/* User Avatar */}
            {isUser && (
                <div className="w-9 h-9 rounded-xl
                    bg-indigo-500/15 border border-indigo-400/30
                    flex items-center justify-center shrink-0">

                    <User size={19} className="text-indigo-300" />
                </div>
            )}
        </div>
    );
}

export default ChatMessage;