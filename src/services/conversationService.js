
import api from './api';

// Get all conversations of the logged-in user
export const getConversations = async () => {
    const response = await api.get('/conversations');

    return response.data;
};

// Create a new conversation for the logged-in user
export const createConversation = async (title = 'New Conversation') => {
    const response = await api.post('/conversations', null, {
        params: {
            title: title
        }
    });

    return response.data;
};

// Get a particular conversation
export const getConversation = async (conversationId) => {
    const response = await api.get(`/conversations/${conversationId}`);

    return response.data;
};

// Delete a conversation
export const deleteConversation = async (conversationId) => {
    const response = await api.delete(`/conversations/${conversationId}`);

    return response.data;
};
