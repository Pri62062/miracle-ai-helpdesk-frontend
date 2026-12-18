import { Bot, Plus } from 'lucide-react';

import './futuristic.css';

function WelcomeScreen({ onNewChat }) {
    return (
        <main className="fx-root fx-bg flex-1 h-full flex items-center justify-center px-6">

            <div className="flex flex-col items-center text-center max-w-md">

                <div className="relative w-28 h-28 flex items-center justify-center mb-8">
                    <span className="fx-ring absolute inset-0 rounded-full border border-cyan-400/50" />
                    <span className="fx-ring-delay absolute inset-0 rounded-full border border-violet-400/50" />
                    <div className="fx-accent fx-accent-glow w-[72px] h-[72px] rounded-2xl rotate-45 flex items-center justify-center">
                        <Bot size={32} className="text-white -rotate-45" />
                    </div>
                </div>

                <h1 className="text-3xl font-semibold tracking-tight text-slate-50">
                    Welcome to AI Helpdesk
                </h1>

                <p className="text-sm text-slate-400 mt-3 leading-6">
                    Start a new conversation or select an existing
                    conversation from the sidebar.
                </p>

                <button
                    type="button"
                    onClick={onNewChat}
                    className="fx-accent fx-accent-glow mt-7 flex items-center gap-2 text-white rounded-xl py-3 px-6 text-sm font-medium transition-all hover:brightness-110 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300"
                >
                    <Plus size={18} />
                    Start New Chat
                </button>

            </div>

        </main>
    );
}

export default WelcomeScreen;