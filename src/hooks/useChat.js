import { useState, useEffect, useCallback, useRef } from 'react';
import { getConversations, createConversation, getConversation, deleteConversation } from '../services/conversationService';
import { sendMessage, getChatMessages } from '../services/chatService';

function getErrorMessage(err, fallbackMessage) {
    console.error('Error:', err);
    console.error('HTTP Status:', err.response?.status);
    console.error('Backend Response:', err.response?.data);

    const responseData = err.response?.data;

    if (typeof responseData === 'string' && responseData.trim()) {
        return responseData;
    }
    if (responseData?.message && responseData.message !== 'An unexpected error occurred') {
        return responseData.message;
    }
    if (responseData?.detail) return responseData.detail;

    const status = err.response?.status;
    if (status === 401) return 'Your session expired. Please sign in again.';
    if (status === 403) return 'Request was blocked (session/CSRF). Please refresh the page and try again.';
    if (status === 500) return 'Server error while processing your request. Please try again in a moment.';
    if (err.code === 'ERR_NETWORK') {
        return 'Cannot connect to the server. Please check your connection and try again.';
    }
    return err.message || fallbackMessage;
}

function makeTitleFromMessage(message) {
    const cleaned = (message || '').trim().replace(/\s+/g, ' ');
    if (!cleaned) return 'New Conversation';
    return cleaned.length > 48 ? `${cleaned.slice(0, 48).trim()}...` : cleaned;
}

function useChat() {
    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [selectedModel, setSelectedModel] = useState('gemini-3.5-flash-lite');
    const [isLoading, setIsLoading] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState('');

    const previewUrlsRef = useRef([]);
    const activeConversationRef = useRef(null);

    useEffect(() => {
        activeConversationRef.current = activeConversation;
    }, [activeConversation]);

    const releasePreviewUrls = useCallback(() => {
        previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
        previewUrlsRef.current = [];
    }, []);

    useEffect(() => {
        return () => {
            previewUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
            previewUrlsRef.current = [];
        };
    }, []);

    const loadConversations = useCallback(async () => {
        try {
            setIsLoading(true);
            setError('');
            const data = await getConversations();
            setConversations(Array.isArray(data) ? data : []);
        } catch (err) {
            const status = err.response?.status;
            if (status === 500) {
                setConversations([]);
                setError('Unable to load conversations from the server right now. You can still start a new chat.');
            } else {
                setError(getErrorMessage(err, 'Unable to load conversations.'));
            }
        } finally {
            setIsLoading(false);
        }
    }, []);

    const openConversation = async (conversation) => {
        try {
            setIsLoading(true);
            setError('');
            const [conversationDetails, chatMessages] = await Promise.all([
                getConversation(conversation.id).catch(() => null),
                getChatMessages(conversation.id)
            ]);
            releasePreviewUrls();
            setActiveConversation(conversationDetails || conversation);
            setMessages(Array.isArray(chatMessages) ? chatMessages : []);
        } catch (err) {
            setError(getErrorMessage(err, 'Unable to open this conversation.'));
        } finally {
            setIsLoading(false);
        }
    };

    const handleNewChat = async () => {
        try {
            setError('');
            const data = await createConversation('New Conversation');
            releasePreviewUrls();
            setConversations((previous) => [data, ...previous.filter((c) => c.id !== data.id)]);
            setActiveConversation(data);
            setMessages([]);
        } catch (err) {
            setError(getErrorMessage(err, 'Unable to create a new conversation.'));
        }
    };

    const handleDeleteConversation = async (conversationId) => {
        try {
            setError('');
            await deleteConversation(conversationId);
            setConversations((previous) => previous.filter((c) => c.id !== conversationId));
            if (activeConversation?.id === conversationId) {
                releasePreviewUrls();
                setActiveConversation(null);
                setMessages([]);
            }
        } catch (err) {
            setError(getErrorMessage(err, 'Unable to delete this conversation.'));
        }
    };

    const handleSendMessage = async (message, files = []) => {
        const trimmedMessage = message?.trim() || '';
        const selectedFiles = Array.isArray(files) ? files : files ? [files] : [];

        if ((!trimmedMessage && selectedFiles.length === 0) || isSending) return;
        if (!activeConversation) {
            setError('Please create a new conversation first.');
            return;
        }

        const conversationId = activeConversation.id;
        const isFirstMessage = messages.length === 0;

        const attachmentPreviews = selectedFiles.map((file) => {
            const url = URL.createObjectURL(file);
            previewUrlsRef.current.push(url);
            return { name: file.name, url, type: file.type || 'application/octet-stream' };
        });
        const imagePreviews = attachmentPreviews.filter((file) => file.type.startsWith('image/'));
        const tempUserId = `temp-user-${Date.now()}`;
        const temporaryUserMessage = {
            id: tempUserId,
            role: 'USER',
            content: trimmedMessage,
            attachments: selectedFiles.map((file) => file.name),
            imageUrls: imagePreviews,
            attachmentPreviews,
            createdAt: new Date().toISOString()
        };

        try {
            setIsSending(true);
            setError('');
            setMessages((previous) => [...previous, temporaryUserMessage]);

            if (isFirstMessage && trimmedMessage) {
                const nextTitle = makeTitleFromMessage(trimmedMessage);
                setActiveConversation((prev) => (prev && prev.id === conversationId ? { ...prev, title: nextTitle } : prev));
                setConversations((prev) => prev.map((c) => (c.id === conversationId ? { ...c, title: nextTitle } : c)));
            }

            const aiResponse = await sendMessage(conversationId, trimmedMessage, selectedModel, selectedFiles);

            const assistantContent =
                typeof aiResponse === 'string'
                    ? aiResponse
                    : aiResponse?.content ?? aiResponse?.message ?? aiResponse?.reply ?? aiResponse?.answer ?? JSON.stringify(aiResponse);

            setMessages((previous) => [
                ...previous,
                { id: `temp-ai-${Date.now()}`, role: 'ASSISTANT', content: assistantContent, createdAt: new Date().toISOString() }
            ]);

            try {
                const updatedConversations = await getConversations();
                if (Array.isArray(updatedConversations)) {
                    setConversations(updatedConversations);
                    const updatedActive = updatedConversations.find((c) => c.id === conversationId);
                    if (updatedActive && activeConversationRef.current?.id === conversationId) {
                        setActiveConversation((prev) => (prev && prev.id === conversationId ? { ...prev, ...updatedActive } : prev));
                    }
                }
            } catch (refreshErr) {
                console.warn('Conversation refresh failed after send:', refreshErr?.response?.status);
            }
        } catch (err) {
            setError(getErrorMessage(err, 'Unable to get a response. Please try again.'));
            setMessages((previous) =>
                previous.map((item) =>
                    item.id === tempUserId ? { ...item, failed: true } : item
                )
            );
        } finally {
            setIsSending(false);
        }
    };

    useEffect(() => {
        Promise.resolve().then(loadConversations);
    }, [loadConversations]);

    return {
        conversations,
        activeConversation,
        messages,
        selectedModel,
        isLoading,
        isSending,
        error,
        setSelectedModel,
        loadConversations,
        openConversation,
        handleNewChat,
        handleDeleteConversation,
        handleSendMessage
    };
}

export default useChat;
