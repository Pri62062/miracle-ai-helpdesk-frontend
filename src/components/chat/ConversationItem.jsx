
import { MessageSquare, Trash2 } from 'lucide-react';
import { formatRelativeDate } from '../../utils/formatDate';

function ConversationItem({
    conversation,
    isActive,
    onSelect,
    onDelete
}) {

    const handleDelete = (e) => {
        // Prevent the conversation selection click
        e.stopPropagation();

        onDelete(conversation.id);
    };

    return (
        <div
            onClick={() => onSelect(conversation)}
            className={`group flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-colors ${
                isActive
                    ? 'bg-blue-50 border border-blue-100'
                    : 'hover:bg-gray-100 border border-transparent'
            }`}
        >

            <MessageSquare
                size={18}
                className={`shrink-0 ${
                    isActive ? 'text-blue-600' : 'text-gray-500'
                }`}
            />

            <div className="flex-1 min-w-0">

                <p className={`text-sm font-medium truncate ${
                    isActive ? 'text-blue-700' : 'text-gray-700'
                }`}>
                    {conversation.title || 'New Conversation'}
                </p>

                <p className="text-xs text-gray-400 mt-1">
                    {formatRelativeDate(
                        conversation.updatedAt || conversation.createdAt
                    )}
                </p>

            </div>

            <button
                type="button"
                onClick={handleDelete}
                title="Delete conversation"
                className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
            >
                <Trash2 size={16} />
            </button>

        </div>
    );
}

export default ConversationItem;
