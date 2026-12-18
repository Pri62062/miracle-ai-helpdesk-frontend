
import { Bot, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { formatDate } from '../../utils/formatDate';

function ChatMessage({ message }) {

    const isUser = message.role === 'USER';

    return (
        <div className={`flex gap-3 w-full mb-6 ${
            isUser ? 'justify-end' : 'justify-start'
        }`}>

            {/* AI Avatar */}
            {!isUser && (
                <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                    <Bot size={20} className="text-blue-600" />
                </div>
            )}

            {/* Message Content */}
            <div className={`max-w-[80%] ${
                isUser ? 'items-end' : 'items-start'
            } flex flex-col`}>

                <div className={`rounded-2xl px-4 py-3 text-sm leading-7 ${
                    isUser
                        ? 'bg-blue-600 text-white rounded-br-sm'
                        : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'
                }`}>

                    {/* Display uploaded image */}
                    {isUser && message.imageUrl && (
                        <img
                            src={message.imageUrl}
                            alt="Uploaded attachment"
                            className="max-w-full max-h-72 rounded-lg mb-2 object-contain"
                        />
                    )}

                    {/* User message */}
                    {isUser ? (
                        message.content && (
                            <p className="whitespace-pre-wrap">
                                {message.content}
                            </p>
                        )
                    ) : (

                        /* AI response with Markdown support */
                        <div className="prose prose-sm max-w-none
                            prose-pre:bg-gray-900 prose-pre:text-gray-100
                            prose-code:text-blue-700
                            prose-a:text-blue-600
                            prose-table:border-collapse
                            prose-th:border prose-th:border-gray-300
                            prose-th:p-2
                            prose-td:border prose-td:border-gray-300
                            prose-td:p-2">

                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={{

                                    pre: ({ children }) => (
                                        <pre className="bg-gray-900 text-gray-100 rounded-lg p-4 overflow-x-auto my-3">
                                            {children}
                                        </pre>
                                    ),

                                    code: ({ className, children, ...props }) => {

                                        const isBlock = className?.startsWith('language-');

                                        return (
                                            <code
                                                className={
                                                    isBlock
                                                        ? 'text-gray-100 text-sm'
                                                        : 'bg-gray-100 text-blue-700 px-1 py-0.5 rounded'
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

                {/* Timestamp */}
                {message.createdAt && (
                    <span className="text-xs text-gray-400 mt-1 px-1">
                        {formatDate(message.createdAt)}
                    </span>
                )}

            </div>

            {/* User Avatar */}
            {isUser && (
                <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                    <User size={19} className="text-gray-600" />
                </div>
            )}

        </div>
    );
}

export default ChatMessage;
