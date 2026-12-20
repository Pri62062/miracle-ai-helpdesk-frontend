import api from './api';

export const sendMessage = async (conversationId, message, modelName, files = [], signal) => {
    const formData = new FormData();

    if (message && message.trim()) {
        formData.append('message', message.trim());
    }

    if (files && files.length > 0) {
        files.forEach((file) => {
            formData.append('files', file);
        });
    }

    const { data } = await api.post(`/chat/${conversationId}`, formData, {
        params: { modelName },
        signal
    });

    return data;
};

export const getChatMessages = async (conversationId) => {
    const { data } = await api.get(`/chat/${conversationId}`);
    return data;
};
