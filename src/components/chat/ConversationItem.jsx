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
            className={`group relative flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all ${
                isActive
                    ? 'bg-cyan-400/10 border border-cyan-400/30 shadow-[0_0_20px_rgba(34,211,238,0.12)]'
                    : 'hover:bg-white/5 border border-transparent'
            }`}
        >

            {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-[3px] rounded-r-full bg-gradient-to-b from-cyan-300 to-violet-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
            )}

            <MessageSquare
                size={18}
                className={`shrink-0 ${
                    isActive ? 'text-cyan-300' : 'text-slate-400'
                }`}
            />

            <div className="flex-1 min-w-0">

                <p className={`text-sm font-medium truncate ${
                    isActive ? 'text-cyan-100' : 'text-slate-200'
                }`}>
                    {conversation.title || 'New Conversation'}
                </p>

                <p className="fx-mono text-[11px] text-slate-400 mt-1">
                    {formatRelativeDate(
                        conversation.updatedAt || conversation.createdAt
                    )}
                </p>

            </div>

            <button
                type="button"
                onClick={handleDelete}
                title="Delete conversation"
                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all"
            >
                <Trash2 size={16} />
            </button>

        </div>
    );
}

export default ConversationItem;