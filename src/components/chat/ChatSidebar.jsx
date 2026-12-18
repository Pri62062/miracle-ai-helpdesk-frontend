
import {
    MessageSquare,
    Plus
} from 'lucide-react';

import ConversationItem from './ConversationItem';

function ChatSidebar({
    conversations,
    activeConversationId,
    onNewChat,
    onSelectConversation,
    onDeleteConversation,
    isLoading
}) {

    return (
        <aside className="w-72 h-screen bg-white border-r border-gray-200 flex flex-col">

            {/* Application Header */}
            <div className="p-5 border-b border-gray-100">

                <div className="flex items-center justify-center gap-3">

                                    {/* Miracle Company Logo */}
                        <div className="w-20 h-16 flex items-center justify-center shrink-0">
                            <img
                                src="/miracle-logo-light.png"
                                alt="Miracle Software Systems Logo"
                                className="w-full h-full object-contain scale-125"
                            />
                        </div>

                   

                </div>

            </div>

            {/* New Conversation Button */}
            <div className="p-4">

                <button
                    type="button"
                    onClick={onNewChat}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 px-4 text-sm font-medium transition-colors"
                >
                    <Plus size={18} />
                    New Chat
                </button>

            </div>

            {/* Conversation History */}
            <div className="flex-1 overflow-y-auto px-3 pb-4">

                <div className="flex items-center justify-between px-2 mb-3">

                    <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Recent Conversations
                    </h2>

                    <MessageSquare
                        size={15}
                        className="text-gray-400"
                    />

                </div>

                {isLoading ? (

                    <p className="text-sm text-gray-400 text-center py-6">
                        Loading conversations...
                    </p>

                ) : conversations.length === 0 ? (

                    <div className="text-center py-8 px-3">

                        <MessageSquare
                            size={28}
                            className="mx-auto text-gray-300 mb-2"
                        />

                        <p className="text-sm text-gray-500">
                            No conversations yet
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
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

            {/* Sidebar Footer */}
            <div className="border-t border-gray-100 p-4">

                <p className="text-xs text-center text-gray-400">
                    AI Helpdesk Assistant
                </p>

            </div>

        </aside>
    );
}

export default ChatSidebar;
