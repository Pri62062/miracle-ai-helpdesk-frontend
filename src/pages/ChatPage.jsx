import { useState } from 'react';
import { AlertCircle } from 'lucide-react';

import ChatSidebar from '../components/chat/ChatSidebar';
import ChatWindow from '../components/chat/ChatWindow';
import WelcomeScreen from '../components/chat/WelcomeScreen';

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
        handleSendMessage,
        stopGenerating

    } = useChat();

    // Sidebar open/close (remembered after refresh)
    const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
        try {
            return localStorage.getItem('sidebarOpen') !== 'false';
        } catch {
            return true;
        }
    });

    const toggleSidebar = () => {
        const next = !isSidebarOpen;
        setIsSidebarOpen(next);

        try {
            localStorage.setItem('sidebarOpen', String(next));
        } catch {
            /* ignore storage errors */
        }
    };

    return (

        <div className="h-screen w-full flex overflow-hidden bg-[#060a14]">

            {/* Left Sidebar */}
            <ChatSidebar
                conversations={conversations}
                activeConversationId={activeConversation?.id}
                onNewChat={handleNewChat}
                onSelectConversation={openConversation}
                onDeleteConversation={handleDeleteConversation}
                isLoading={isLoading}
                isOpen={isSidebarOpen}
                onToggle={toggleSidebar}
            />

            {/* Main Chat Area */}
            <div className="flex-1 min-w-0 flex flex-col relative">

                {/* Error Message */}
                {error && (

                    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-rose-500/10 backdrop-blur-md border border-rose-400/40 text-rose-300 px-4 py-3 rounded-xl shadow-[0_0_24px_rgba(244,63,94,0.25)]">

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
                        onStop={stopGenerating}
                        isLoading={isLoading}
                        isSending={isSending}
                    />

                ) : (

                    <WelcomeScreen onNewChat={handleNewChat} />

                )}

            </div>

        </div>

    );

}

export default ChatPage;