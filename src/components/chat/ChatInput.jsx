
import { useState, useRef } from 'react';

import {
    Send,
    Paperclip,
    Loader2,
    X
} from 'lucide-react';

function ChatInput({ onSendMessage, isLoading }) {

    const [message, setMessage] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    const fileInputRef = useRef(null);

    const handleSend = () => {

        const trimmedMessage = message.trim();

        if ((!trimmedMessage && !selectedFile) || isLoading) {
            return;
        }

        onSendMessage(trimmedMessage, selectedFile);

        setMessage('');
        setSelectedFile(null);
        setPreviewUrl(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleKeyDown = (e) => {

        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleFileChange = (e) => {

        const file = e.target.files?.[0];

        if (!file) return;

        // Allow only PNG and JPG images
        const allowedTypes = [
            'image/png',
            'image/jpeg'
        ];

        if (!allowedTypes.includes(file.type)) {
            alert('Please select a PNG or JPG image.');
            e.target.value = '';
            return;
        }

        // Maximum image size: 10 MB
        if (file.size > 10 * 1024 * 1024) {
            alert('Image size must not exceed 10 MB.');
            e.target.value = '';
            return;
        }

        // Replace previous preview URL
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const removeFile = () => {

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        setSelectedFile(null);
        setPreviewUrl(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="border border-gray-200 rounded-2xl bg-white shadow-sm p-3">

            {/* Selected Image Preview */}
            {selectedFile && (
                <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl p-3 mb-3">

                    <div className="flex items-center gap-3 min-w-0">

                        <img
                            src={previewUrl}
                            alt="Selected image preview"
                            className="w-14 h-14 object-cover rounded-lg border border-gray-200"
                        />

                        <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-700 truncate">
                                {selectedFile.name}
                            </p>

                            <p className="text-xs text-gray-400">
                                {(selectedFile.size / 1024).toFixed(1)} KB
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={removeFile}
                        disabled={isLoading}
                        className="p-1 text-gray-400 hover:text-red-500"
                        title="Remove image"
                    >
                        <X size={18} />
                    </button>

                </div>
            )}

            {/* Message Input */}
            <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything..."
                rows={2}
                disabled={isLoading}
                className="w-full resize-none outline-none text-sm text-gray-800 placeholder-gray-400 px-2 py-2 disabled:opacity-60"
            />

            {/* Hidden Image Input */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleFileChange}
                className="hidden"
            />

            <div className="flex items-center justify-between mt-2">

                {/* Image Attachment Button */}
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading}
                    title="Attach an image"
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                >
                    <Paperclip size={19} />
                </button>

                {/* Send Button */}
                <button
                    type="button"
                    onClick={handleSend}
                    disabled={(!message.trim() && !selectedFile) || isLoading}
                    className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-xl p-2.5 transition-colors"
                >
                    {isLoading ? (
                        <Loader2 size={19} className="animate-spin" />
                    ) : (
                        <Send size={19} />
                    )}
                </button>

            </div>

            <p className="text-center text-xs text-gray-400 mt-2">
                PNG/JPG · Max 10 MB · Enter to send · Shift + Enter for new line
            </p>

        </div>
    );
}

export default ChatInput;
