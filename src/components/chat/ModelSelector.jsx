
import { Sparkles, ChevronDown } from 'lucide-react';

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

function ModelSelector({ selectedModel, onModelChange }) {

    return (
        <div className="flex items-center gap-2">

            <Sparkles size={18} className="text-blue-500" />

            <div className="relative">

                <select
                    value={selectedModel}
                    onChange={(e) => onModelChange(e.target.value)}
                    className="appearance-none bg-white border border-gray-200 rounded-lg px-3 py-2 pr-9 text-sm font-medium text-gray-700 outline-none focus:border-blue-500 cursor-pointer hover:bg-gray-50"
                >

                    {AVAILABLE_MODELS.map((model) => (
                        <option key={model.id} value={model.id}>
                            {model.name} - {model.description}
                        </option>
                    ))}

                </select>

                <ChevronDown
                    size={15}
                    className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500"
                />

            </div>

        </div>
    );
}

export default ModelSelector;
