
import api from './api';

// Get all conversations belonging to a user
export const getConversations = async (userId) => {
    const response = await api.get('/conversations', {
        params: {
            userId: userId
        }
    });

    return response.data;
};

// Create a new conversation
export const createConversation = async (userId, title = 'New Conversation') => {
    const response = await api.post('/conversations', null, {
        params: {
            userId: userId,
            title: title
        }
    });

    return response.data;
};

// Get a particular conversation
export const getConversation = async (conversationId, userId) => {
    const response = await api.get(`/conversations/${conversationId}`, {
        params: {
            userId: userId
        }
    });

    return response.data;
};

// Delete a conversation
export const deleteConversation = async (conversationId, userId) => {
    const response = await api.delete(`/conversations/${conversationId}`, {
        params: {
            userId: userId
        }
    });

    return response.data;
};
