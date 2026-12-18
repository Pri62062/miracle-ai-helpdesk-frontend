
import { useState, useEffect, useCallback } from 'react';

import {
    getConversations,
    createConversation,
    getConversation,
    deleteConversation
} from '../services/conversationService';

import {
    sendMessage,
    getChatMessages
} from '../services/chatService';

// Temporary development user ID.
const USER_ID = 1;

function getErrorMessage(err, fallbackMessage) {
    console.error('Error:', err);
    console.error('HTTP Status:', err.response?.status);
    console.error('Backend Response:', err.response?.data);

    const responseData = err.response?.data;

    if (typeof responseData === 'string' && responseData.trim()) {
        return responseData;
    }

    if (responseData?.message) {
        return responseData.message;
    }

    if (responseData?.detail) {
        return responseData.detail;
    }

    if (err.code === 'ERR_NETWORK') {
        return 'Cannot connect to the backend. Check whether Spring Boot is running on port 8080 and CORS is configured.';
    }

    return err.message || fallbackMessage;
}

function useChat() {

    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);

    const [selectedModel, setSelectedModel] = useState(
        'gemini-3.5-flash-lite'
    );

    const [isLoading, setIsLoading] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState('');

    // 1. Load all conversations
    const loadConversations = useCallback(async () => {

        try {
            setIsLoading(true);
            setError('');

            console.log('Loading conversations for user:', USER_ID);

            const data = await getConversations(USER_ID);

            console.log('Conversations received:', data);

            setConversations(Array.isArray(data) ? data : []);

        } catch (err) {

            setError(
                getErrorMessage(err, 'Unable to load conversations.')
            );

        } finally {
            setIsLoading(false);
        }

    }, []);

    // 2. Open an existing conversation
    const openConversation = async (conversation) => {

        try {
            setIsLoading(true);
            setError('');

            console.log('Opening conversation:', conversation.id);

            const conversationDetails = await getConversation(
                conversation.id,
                USER_ID
            );

            const chatMessages = await getChatMessages(
                conversation.id
            );

            setActiveConversation(conversationDetails);

            setMessages(Array.isArray(chatMessages) ? chatMessages : []);

        } catch (err) {

            setError(
                getErrorMessage(err, 'Unable to open this conversation.')
            );

        } finally {
            setIsLoading(false);
        }

    };

    // 3. Create a new conversation
    const handleNewChat = async () => {

        try {
            setError('');

            const data = await createConversation(USER_ID);

            setConversations((previous) => [
                data,
                ...previous
            ]);

            setActiveConversation(data);
            setMessages([]);

        } catch (err) {

            setError(
                getErrorMessage(err, 'Unable to create a new conversation.')
            );

        }

    };

    // 4. Delete a conversation
    const handleDeleteConversation = async (conversationId) => {

        try {
            setError('');

            await deleteConversation(conversationId, USER_ID);

            setConversations((previous) =>
                previous.filter(
                    (conversation) =>
                        conversation.id !== conversationId
                )
            );

            if (activeConversation?.id === conversationId) {
                setActiveConversation(null);
                setMessages([]);
            }

        } catch (err) {

            setError(
                getErrorMessage(err, 'Unable to delete this conversation.')
            );

        }

    };

    // 5. Send a text message with an optional image
    const handleSendMessage = async (message, image = null) => {

        const trimmedMessage = message?.trim() || '';

        // Allow text-only, image-only, and text + image
        if ((!trimmedMessage && !image) || isSending) {
            return;
        }

        if (!activeConversation) {
            setError('Please create a new conversation first.');
            return;
        }

        // Create a temporary image preview URL
        const imagePreview = image
            ? URL.createObjectURL(image)
            : null;

        const temporaryUserMessage = {
            id: `temp-user-${Date.now()}`,
            role: 'USER',
            content: trimmedMessage,
            imageUrl: imagePreview,
            createdAt: new Date().toISOString()
        };

        try {
            setIsSending(true);
            setError('');

            // Display user message immediately
            setMessages((previous) => [
                ...previous,
                temporaryUserMessage
            ]);

            console.log('Sending message:', trimmedMessage);
            console.log('Selected image:', image?.name);
            console.log('Selected model:', selectedModel);

            // Send message and optional image to backend
            const aiResponse = await sendMessage(
                activeConversation.id,
                USER_ID,
                trimmedMessage,
                selectedModel,
                image
            );

            console.log('Gemini response:', aiResponse);

            const temporaryAiMessage = {
                id: `temp-ai-${Date.now()}`,
                role: 'ASSISTANT',
                content: aiResponse,
                createdAt: new Date().toISOString()
            };

            setMessages((previous) => [
                ...previous,
                temporaryAiMessage
            ]);

            // Refresh conversation history
            const updatedConversations = await getConversations(USER_ID);

            setConversations(
                Array.isArray(updatedConversations)
                    ? updatedConversations
                    : []
            );

        } catch (err) {

            setError(
                getErrorMessage(
                    err,
                    'Unable to get a response. Please try again.'
                )
            );

            // Remove temporary user message if sending failed
            setMessages((previous) =>
                previous.filter(
                    (item) => item.id !== temporaryUserMessage.id
                )
            );

            // Release temporary image URL if sending failed
            if (imagePreview) {
                URL.revokeObjectURL(imagePreview);
            }

        } finally {
            setIsSending(false);
        }

    };

    // 6. Load conversations when hook initializes
    useEffect(() => {

        const initializeChat = async () => {
            await loadConversations();
        };

        initializeChat();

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
