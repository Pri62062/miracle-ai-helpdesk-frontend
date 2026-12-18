import { useState, useRef, useEffect, useMemo } from 'react';

import {
    Send,
    Paperclip,
    Loader2,
    X,
    Mic,
    MicOff,
    FileText,
    FileSpreadsheet,
    Image
} from 'lucide-react';

import ModelSelector from './ModelSelector';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const allowedExtensions = [
    'pdf',
    'xlsx',
    'xls',
    'png',
    'jpg',
    'jpeg'
];

const getExtension = (fileName) => {
    return fileName.split('.').pop().toLowerCase();
};

const isImageFile = (file) => {
    return file.type.startsWith('image/') &&
        ['png', 'jpg', 'jpeg'].includes(getExtension(file.name));
};

const getFileIcon = (file) => {

    const extension = getExtension(file.name);

    if (extension === 'pdf') {
        return <FileText size={24} className="text-rose-400" />;
    }

    if (['xlsx', 'xls'].includes(extension)) {
        return <FileSpreadsheet size={24} className="text-emerald-400" />;
    }

    return <Image size={24} className="text-cyan-400" />;
};

function ChatInput({
    onSendMessage,
    isLoading,
    selectedModel = 'gemini-3.5-flash-lite',
    onModelChange
}) {

    const [message, setMessage] = useState('');
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [isListening, setIsListening] = useState(false);
    const [speechError, setSpeechError] = useState('');

    const fileInputRef = useRef(null);
    const recognitionRef = useRef(null);
    const textareaRef = useRef(null);

    // Stop microphone when component is removed
    useEffect(() => {
        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.onend = null;
                recognitionRef.current.stop();
            }
        };
    }, []);

    // Create image preview URLs once per file list (not on every render)
    const previewUrls = useMemo(
        () =>
            selectedFiles.map((file) =>
                isImageFile(file) ? URL.createObjectURL(file) : null
            ),
        [selectedFiles]
    );

    // Release old preview URLs
    useEffect(() => {
        return () => {
            previewUrls.forEach((url) => {
                if (url) URL.revokeObjectURL(url);
            });
        };
    }, [previewUrls]);

    // Auto-grow textarea (max 160px)
    useEffect(() => {
        const el = textareaRef.current;
        if (!el) return;

        el.style.height = 'auto';
        el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
    }, [message]);

    const handleFileChange = (e) => {

        const files = Array.from(e.target.files || []);

        if (!files.length) return;

        const validFiles = [];

        for (const file of files) {

            const extension = getExtension(file.name);

            if (!allowedExtensions.includes(extension)) {
                alert(`${file.name}: Unsupported file type.`);
                continue;
            }

            if (file.size > MAX_FILE_SIZE) {
                alert(`${file.name}: File size must not exceed 10 MB.`);
                continue;
            }

            const isAllowedImage = isImageFile(file);

            if (
                ['png', 'jpg', 'jpeg'].includes(extension) &&
                !isAllowedImage
            ) {
                alert(`${file.name}: Please select a valid PNG or JPEG image.`);
                continue;
            }

            validFiles.push(file);
        }

        if (validFiles.length) {

            setSelectedFiles((previous) => {

                const existing = [...previous];

                validFiles.forEach((file) => {
                    const alreadyExists = existing.some(
                        (item) =>
                            item.name === file.name &&
                            item.size === file.size &&
                            item.lastModified === file.lastModified
                    );

                    if (!alreadyExists) {
                        existing.push(file);
                    }
                });

                return existing;
            });

        }

        e.target.value = '';
    };

    // Send message and all selected files
    const handleSend = () => {

        const trimmedMessage = message.trim();

        if (
            (!trimmedMessage && selectedFiles.length === 0) ||
            isLoading
        ) {
            return;
        }

        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }

        onSendMessage(trimmedMessage, selectedFiles);

        setMessage('');
        setSelectedFiles([]);
        setSpeechError('');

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

    const removeFile = (index) => {

        setSelectedFiles((previous) =>
            previous.filter((_, i) => i !== index)
        );
    };

    // Voice-to-Text
    const toggleVoiceRecognition = () => {

        if (isListening) {
            recognitionRef.current?.stop();
            return;
        }

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setSpeechError(
                'Voice recognition is not supported in this browser. Please use Chrome or Edge.'
            );
            return;
        }

        setSpeechError('');

        const recognition = new SpeechRecognition();

        recognition.lang = 'en-IN';
        recognition.continuous = true;
        recognition.interimResults = true;

        recognition.onstart = () => {
            setIsListening(true);
        };

        recognition.onresult = (event) => {

            let finalTranscript = '';

            for (
                let i = event.resultIndex;
                i < event.results.length;
                i++
            ) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }

            if (finalTranscript.trim()) {
                setMessage((previous) => {
                    const separator = previous.trim() ? ' ' : '';
                    return previous + separator + finalTranscript.trim();
                });
            }
        };

        recognition.onerror = (event) => {

            console.error('Speech recognition error:', event.error);

            if (event.error === 'not-allowed') {
                setSpeechError(
                    'Microphone permission denied. Please allow microphone access.'
                );
            } else if (event.error === 'no-speech') {
                setSpeechError('No speech detected. Please try again.');
            } else {
                setSpeechError(
                    `Voice recognition error: ${event.error}`
                );
            }

            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current = recognition;

        try {
            recognition.start();
        } catch (error) {
            console.error('Unable to start speech recognition:', error);
            setIsListening(false);
            setSpeechError(
                'Unable to start the microphone. Please try again.'
            );
        }
    };

    return (
        <div className="fx-input-frame">

            <div className="fx-input-inner px-3 py-2">

                {/* Selected File Previews */}
                {selectedFiles.length > 0 && (

                    <div className="flex flex-wrap gap-2 mb-2">

                        {selectedFiles.map((file, index) => (

                            <div
                                key={`${file.name}-${file.lastModified}-${index}`}
                                className="flex items-center justify-between
                                    gap-3 bg-white/5 border border-cyan-400/20
                                    rounded-xl p-2 min-w-0 max-w-full"
                            >

                                <div className="flex items-center gap-3 min-w-0">

                                    {previewUrls[index] ? (

                                        <img
                                            src={previewUrls[index]}
                                            alt={file.name}
                                            className="w-10 h-10 object-cover
                                                rounded-lg border border-cyan-400/30"
                                        />

                                    ) : (

                                        <div className="w-10 h-10 rounded-lg
                                            bg-white/5 flex items-center
                                            justify-center shrink-0">

                                            {getFileIcon(file)}

                                        </div>

                                    )}

                                    <div className="min-w-0">

                                        <p className="text-sm font-medium
                                            text-slate-100 truncate max-w-[200px]">

                                            {file.name}

                                        </p>

                                        <p className="fx-mono text-xs text-slate-400">

                                            {(file.size / 1024).toFixed(1)} KB

                                        </p>

                                    </div>

                                </div>

                                <button
                                    type="button"
                                    onClick={() => removeFile(index)}
                                    disabled={isLoading}
                                    className="p-1.5 text-slate-400
                                        hover:text-rose-400
                                        hover:bg-rose-500/10 rounded-lg
                                        transition-colors shrink-0"
                                    title="Remove attachment"
                                >

                                    <X size={18} />

                                </button>

                            </div>

                        ))}

                    </div>

                )}

                {/* Message Input (single row, grows while typing) */}
                <div className="flex items-start gap-2">

                    <span
                        className="fx-mono text-cyan-400 text-lg
                            leading-none pt-[11px] pl-1 select-none"
                        aria-hidden="true"
                    >
                        ›
                    </span>

                    <textarea
                        ref={textareaRef}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask anything... (Shift + Enter for new line)"
                        rows={1}
                        disabled={isLoading}
                        className="fx-scroll w-full resize-none bg-transparent
                            outline-none text-sm text-slate-100
                            placeholder-slate-500 px-1 py-2 max-h-40
                            overflow-y-auto disabled:opacity-60"
                    />

                </div>

                {/* Voice Listening Indicator */}
                {isListening && (

                    <div className="flex items-center gap-3 px-2 mt-1">

                        <div
                            className="flex items-center gap-[3px] h-5"
                            aria-hidden="true"
                        >

                            <span className="fx-wave-bar" />
                            <span className="fx-wave-bar [animation-delay:120ms]" />
                            <span className="fx-wave-bar [animation-delay:240ms]" />
                            <span className="fx-wave-bar [animation-delay:360ms]" />
                            <span className="fx-wave-bar [animation-delay:480ms]" />

                        </div>

                        <p className="text-xs text-cyan-300">
                            Listening... Speak into your microphone.
                        </p>

                    </div>

                )}

                {speechError && (
                    <p className="text-xs text-rose-400 px-2 mt-1">
                        {speechError}
                    </p>
                )}

                {/* File Input */}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.xlsx,.xls,.png,.jpg,.jpeg"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                />

                {/* Toolbar: attach, mic, model | send */}
                <div className="flex items-center justify-between gap-2 mt-1">

                    <div className="flex items-center gap-1 min-w-0">

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isLoading}
                            title="Attach files (PDF, XLSX, XLS, PNG, JPG · Max 10 MB per file)"
                            className="p-2 text-slate-400
                                hover:text-cyan-300 hover:bg-cyan-400/10
                                rounded-lg transition-colors
                                disabled:opacity-40
                                focus-visible:outline focus-visible:outline-2
                                focus-visible:outline-cyan-400"
                        >

                            <Paperclip size={19} />

                        </button>

                        <button
                            type="button"
                            onClick={toggleVoiceRecognition}
                            disabled={isLoading}
                            title={isListening ? 'Stop recording' : 'Speak your message'}
                            className={`p-2 rounded-lg transition-colors
                                disabled:opacity-40
                                focus-visible:outline focus-visible:outline-2
                                focus-visible:outline-cyan-400 ${
                                isListening
                                    ? 'text-rose-300 bg-rose-500/15 hover:bg-rose-500/25 shadow-[0_0_16px_rgba(244,63,94,0.35)]'
                                    : 'text-slate-400 hover:text-cyan-300 hover:bg-cyan-400/10'
                            }`}
                        >

                            {isListening ? (
                                <MicOff size={19} />
                            ) : (
                                <Mic size={19} />
                            )}

                        </button>

                        {/* Model dropdown */}
                        <div className="ml-1">
                            <ModelSelector
                                selectedModel={selectedModel}
                                onModelChange={onModelChange}
                            />
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={handleSend}
                        disabled={
                            (!message.trim() && selectedFiles.length === 0) ||
                            isLoading
                        }
                        className="fx-accent fx-accent-glow text-white
                            rounded-xl p-2.5 shrink-0 transition-all
                            hover:brightness-110 active:scale-95
                            disabled:!bg-none disabled:bg-slate-700
                            disabled:shadow-none disabled:text-slate-500
                            disabled:cursor-not-allowed
                            focus-visible:outline focus-visible:outline-2
                            focus-visible:outline-cyan-300"
                    >

                        {isLoading ? (
                            <Loader2 size={19} className="animate-spin" />
                        ) : (
                            <Send size={19} />
                        )}

                    </button>

                </div>

            </div>

        </div>
    );
}

export default ChatInput;