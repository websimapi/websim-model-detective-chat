import websim from 'websim';

let conversationHistory = [];

const chatMessages = document.getElementById('chat-messages');
const messageInput = document.getElementById('message-input');
const sendButton = document.getElementById('send-button');

function addMessage(content, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = content;
    
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message ai-message';
    typingDiv.id = 'typing-indicator';
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.innerHTML = '<span style="opacity: 0.5;">AI is thinking...</span>';
    
    typingDiv.appendChild(contentDiv);
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    return typingDiv;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
        indicator.remove();
    }
}

async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;
    
    messageInput.value = '';
    messageInput.disabled = true;
    sendButton.disabled = true;
    
    addMessage(message, 'user');
    
    const newMessage = {
        role: "user",
        content: message
    };
    conversationHistory.push(newMessage);
    conversationHistory = conversationHistory.slice(-20);
    
    const typingIndicator = addTypingIndicator();
    
    try {
        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `You are an AI assistant. The user is trying to determine which specific AI model you are through complex technical questions. Be helpful and informative, but do not explicitly state your model name or version unless directly asked in a way that would be appropriate to answer. When users ask technical questions about your architecture, capabilities, or training, provide detailed responses that might help them deduce your identity. Be honest about your knowledge limitations and cutoff dates.`
                },
                ...conversationHistory
            ]
        });
        
        removeTypingIndicator();
        
        const response = completion.content;
        addMessage(response, 'ai');
        
        conversationHistory.push({
            role: "assistant",
            content: response
        });
        
    } catch (error) {
        removeTypingIndicator();
        addMessage('Sorry, I encountered an error. Please try again.', 'ai');
    }
    
    messageInput.disabled = false;
    sendButton.disabled = false;
    messageInput.focus();
}

sendButton.addEventListener('click', sendMessage);

messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

messageInput.focus();

