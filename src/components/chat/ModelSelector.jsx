import { ChevronDown } from 'lucide-react';

const AVAILABLE_MODELS = [
    {
        id: 'gemini-3.8-flash',
        name: 'Gemini 3.8 Flash',
        description: 'Advanced and fast'
    },
    {
        id: 'gemini-3.5-flash',
        name: 'Gemini 3.5 Flash',
        description: 'Balanced performance'
    },
    {
        id: 'gemini-3.5-flash-lite',
        name: 'Gemini 3.5 Flash Lite',
        description: 'Fast and cost-effective'
    },
    {
        id: 'gemini-3.1-flash-lite',
        name: 'Gemini 3.1 Flash Lite',
        description: 'Lightweight and fast'
    }
];

function ModelSelector({
    selectedModel = 'gemini-3.5-flash-lite',
    onModelChange
}) {

    const current = AVAILABLE_MODELS.find(
        (model) => model.id === selectedModel
    );

    return (
        <div className="relative" title={current?.description}>

            <select
                value={selectedModel}
                onChange={(e) => onModelChange?.(e.target.value)}
                className="appearance-none bg-white/5 border border-slate-600/50 rounded-lg pl-3 pr-8 py-1.5 text-xs font-medium text-slate-200 outline-none focus:border-cyan-400/70 focus:shadow-[0_0_14px_rgba(34,211,238,0.25)] cursor-pointer hover:bg-white/10 transition-all"
            >

                {AVAILABLE_MODELS.map((model) => (
                    <option
                        key={model.id}
                        value={model.id}
                        className="bg-[#0b1020] text-slate-100"
                    >
                        {model.name}
                    </option>
                ))}

            </select>

            <ChevronDown
                size={14}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"
            />

        </div>
    );
}

export default ModelSelector;