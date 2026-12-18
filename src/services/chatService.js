
import api from './api';

// Send a text message with an optional image
export const sendMessage = async (
    conversationId,
    userId,
    message,
    modelName,
    image = null
) => {
    try {
        const formData = new FormData();

        // Add text message
        if (message && message.trim()) {
            formData.append('message', message.trim());
        }

        // Add image if selected
        if (image) {
            formData.append('image', image);
        }

        const response = await api.post(
            `/chat/${conversationId}`,
            formData,
            {
                params: {
                    userId: userId,
                    modelName: modelName
                }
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
