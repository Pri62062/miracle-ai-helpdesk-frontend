
import api from './api';

// Send a message with multiple attachments
export const sendMessage = async (
    conversationId,
    userId,
    message,
    modelName,
    files = []
) => {
    try {
        const formData = new FormData();

        // Add text message
        if (message && message.trim()) {
            formData.append('message', message.trim());
        }

        // Add model name and user ID
        // These are sent as query parameters below.

        // Add multiple attachments using the backend field name: files
        if (files && files.length > 0) {
            files.forEach((file) => {
                formData.append('files', file);
            });
        }

        const response = await api.post(
            `/chat/${conversationId}`,
            formData,
            {
                params: {
                    userId,
                    modelName
                },
                withCredentials: true
            }
        );

        return response.data;

    } catch (error) {
        console.error('Failed to send message:', error);
        console.error('HTTP Status:', error.response?.status);
        console.error('Backend Response:', error.response?.data);

        throw error;
    }
};


// Get all messages of a conversation
export const getChatMessages = async (conversationId) => {
    try {
        const response = await api.get(
            `/chat/${conversationId}`
        );

        return response.data;

    } catch (error) {
        console.error('Failed to load chat messages:', error);
        throw error;
    }
};
