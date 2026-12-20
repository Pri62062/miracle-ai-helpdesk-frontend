import api from './api';

export const getConversations = async () => {
    const { data } = await api.get('/conversations');
    return data;
};

export const createConversation = async (title = 'New Conversation') => {
    const { data } = await api.post('/conversations', null, {
        params: { title }
    });
    return data;
};

export const getConversation = async (conversationId) => {
    const { data } = await api.get(`/conversations/${conversationId}`);
    return data;
};

export const deleteConversation = async (conversationId) => {
    const { data } = await api.delete(`/conversations/${conversationId}`);
    return data;
};
