/*
 * Frontend-only share links.
 *
 * The conversation is compressed (gzip when the browser supports it),
 * base64url-encoded and stored in the URL fragment:
 *
 *     https://your-site/shared#g<data>
 *
 * The fragment is never sent to the server, and no backend is needed.
 */

const MAX_LINK_LENGTH = 30000;
export const LONG_LINK_WARNING_LENGTH = 8000;

function toBase64Url(bytes) {
    let binary = '';
    const chunkSize = 0x8000;

    for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode.apply(
            null,
            bytes.subarray(i, i + chunkSize)
        );
    }

    return btoa(binary)
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');
}

function fromBase64Url(text) {
    let base64 = text.replace(/-/g, '+').replace(/_/g, '/');

    while (base64.length % 4) {
        base64 += '=';
    }

    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
    }

    return bytes;
}

async function runStream(bytes, stream) {
    const piped = new Blob([bytes]).stream().pipeThrough(stream);
    return new Uint8Array(await new Response(piped).arrayBuffer());
}

function getAttachmentName(attachment) {
    if (typeof attachment === 'string') {
        return attachment;
    }

    return (
        attachment?.fileName ||
        attachment?.filename ||
        attachment?.originalFileName ||
        attachment?.originalFilename ||
        attachment?.name ||
        'Attachment'
    );
}

/*
 * Build a shareable link from a conversation.
 * Only text, file names and timestamps are shared. Images and files are
 * not included because they sit behind your login.
 */
export async function createShareLink(conversation, messages) {
    const payload = {
        v: 1,
        t: conversation?.title || 'AI Helpdesk Conversation',
        m: (messages || []).map((message) => {
            const names = [];

            if (message.imageUrl || message.imageUrls?.length) {
                names.push('Image attachment');
            }

            (message.attachments || []).forEach((attachment) => {
                names.push(getAttachmentName(attachment));
            });

            return {
                r: message.role === 'USER' ? 'USER' : 'AI',
                c: message.content || '',
                a: names,
                d: message.createdAt || message.timestamp || message.createdDate || null
            };
        })
    };

    const raw = new TextEncoder().encode(JSON.stringify(payload));

    let prefix = 'p';
    let bytes = raw;

    if (typeof CompressionStream !== 'undefined') {
        bytes = await runStream(raw, new CompressionStream('gzip'));
        prefix = 'g';
    }

    const link = `${window.location.origin}/shared#${prefix}${toBase64Url(bytes)}`;

    if (link.length > MAX_LINK_LENGTH) {
        throw new Error(
            'This conversation is too long to fit in a link. Use "Copy conversation text" instead.'
        );
    }

    return link;
}

// Read a conversation back from a URL fragment (with or without "#")
export async function decodeShareHash(hash) {
    const data = (hash || '').replace(/^#/, '');

    if (data.length < 2) {
        throw new Error('This link has no conversation data.');
    }

    const prefix = data[0];
    let bytes = fromBase64Url(data.slice(1));

    if (prefix === 'g') {
        if (typeof DecompressionStream === 'undefined') {
            throw new Error('This browser cannot open this shared link.');
        }

        bytes = await runStream(bytes, new DecompressionStream('gzip'));
    } else if (prefix !== 'p') {
        throw new Error('This share link is not valid.');
    }

    const payload = JSON.parse(new TextDecoder().decode(bytes));

    if (!payload || !Array.isArray(payload.m)) {
        throw new Error('This share link is not valid.');
    }

    return {
        title: payload.t || 'Shared Conversation',
        messages: payload.m.map((item, index) => ({
            id: `shared-${index}`,
            role: item.r === 'USER' ? 'USER' : 'AI',
            content: item.c || '',
            attachments: Array.isArray(item.a) ? item.a : [],
            createdAt: item.d || undefined
        }))
    };
}