
import { AlertCircle } from 'lucide-react';

import ChatSidebar from '../components/chat/ChatSidebar';
import ChatWindow from '../components/chat/ChatWindow';

import useChat from '../hooks/useChat';

function ChatPage() {

    const {
        conversations,
        activeConversation,
        messages,
        selectedModel,
        isLoading,
        isSending,
        error,

        setSelectedModel,

        openConversation,
        handleNewChat,
        handleDeleteConversation,
        handleSendMessage

    } = useChat();

    return (

        <div className="h-screen w-full flex overflow-hidden bg-gray-50">

            {/* Left Sidebar */}
            <ChatSidebar
                conversations={conversations}
                activeConversationId={activeConversation?.id}
                onNewChat={handleNewChat}
                onSelectConversation={openConversation}
                onDeleteConversation={handleDeleteConversation}
                isLoading={isLoading}
            />

            {/* Main Chat Area */}
            <div className="flex-1 min-w-0 flex flex-col relative">

                {/* Error Message */}
                {error && (

                    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl shadow-sm">

                        <AlertCircle size={18} />

                        <p className="text-sm">
                            {error}
                        </p>

                    </div>

                )}

                {/* Chat Window */}
                {activeConversation ? (

                    <ChatWindow
                        conversation={activeConversation}
                        messages={messages}
                        selectedModel={selectedModel}
                        onModelChange={setSelectedModel}
                        onSendMessage={handleSendMessage}
                        isLoading={isLoading}
                        isSending={isSending}
                    />

                ) : (

                    <div className="flex-1 flex flex-col items-center justify-center text-center px-6">

                        <div className="w-20 h-20 rounded-3xl bg-blue-100 flex items-center justify-center mb-6">
                            <AlertCircle
                                size={38}
                                className="text-blue-600"
                            />
                        </div>

                        <h1 className="text-2xl font-bold text-gray-800">
                            Welcome to AI Helpdesk
                        </h1>

                        <p className="text-gray-500 text-sm mt-3 max-w-md">
                            Start a new conversation or select an existing
                            conversation from the sidebar.
                        </p>

                        <button
                            type="button"
                            onClick={handleNewChat}
                            className="mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl text-sm font-medium transition-colors"
                        >
                            Start New Chat
                        </button>

                    </div>

                )}

            </div>

        </div>

    );

}

export default ChatPage;
