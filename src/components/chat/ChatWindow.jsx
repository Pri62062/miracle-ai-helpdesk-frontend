
import { Bot, Sparkles } from 'lucide-react';

import ModelSelector from './ModelSelector';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';

function ChatWindow({
    conversation,
    messages,
    selectedModel,
    onModelChange,
    onSendMessage,
    isSending
}) {

    return (
        <main className="flex-1 h-screen flex flex-col bg-gray-50">

            {/* Chat Header */}
            <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between shrink-0">

                <div className="flex items-center gap-3">

                    <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">
                        <Bot size={20} className="text-blue-600" />
                    </div>

                    <div>
                        <h2 className="text-sm font-semibold text-gray-800">
                            {conversation?.title || 'New Conversation'}
                        </h2>

                        <p className="text-xs text-green-600">
                            AI Assistant
                        </p>
                    </div>

                </div>

                <ModelSelector
                    selectedModel={selectedModel}
                    onModelChange={onModelChange}
                />

            </header>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-6 py-6">

                {messages.length === 0 ? (

                    <div className="h-full flex flex-col items-center justify-center text-center">

                        <div className="w-16 h-16 rounded-2xl bg-blue-100 flex items-center justify-center mb-5">
                            <Sparkles size={32} className="text-blue-600" />
                        </div>

                        <h2 className="text-2xl font-bold text-gray-800">
                            How can I help you today?
                        </h2>

                        <p className="text-sm text-gray-500 mt-2 max-w-md">
                            Ask me about technical issues, software installation,
                            IT support, or anything else you need help with.
                        </p>

                    </div>

                ) : (

                    <div className="max-w-4xl mx-auto">

                        {messages.map((message) => (

                            <ChatMessage
                                key={message.id}
                                message={message}
                            />

                        ))}

                        {isSending && (

                            <div className="flex items-center gap-3 mb-6">

                                <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center">
                                    <Bot size={20} className="text-blue-600" />
                                </div>

                                <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3">
                                    <div className="flex gap-1">
                                        <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" />
                                        <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:150ms]" />
                                        <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:300ms]" />
                                    </div>
                                </div>

                            </div>

                        )}

                    </div>

                )}

            </div>

            {/* Message Input */}
            <div className="bg-gray-50 px-6 pb-5 pt-2 shrink-0">

                <div className="max-w-4xl mx-auto">

                    <ChatInput
                        onSendMessage={onSendMessage}
                        isLoading={isSending}
                    />

                    <p className="text-center text-xs text-gray-400 mt-3">
                        AI can make mistakes. Please verify important information.
                    </p>

                </div>

            </div>

        </main>
    );
}

export default ChatWindow;
