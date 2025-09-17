import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Conversation } from '../../types/argo';
import { ChatHistory } from '../Chat/ChatHistory';
import { ChatConversation } from '../Chat/ChatConversation';

export const ChatPage: React.FC = () => {
  const navigate = useNavigate();
  const { conversationId } = useParams();
  
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const saved = localStorage.getItem('chatConversations');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('chatConversations', JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    if (conversationId) {
      setActiveConversationId(conversationId);
    } else if (conversations.length > 0) {
      // If no ID in URL, redirect to the most recent chat
      navigate(`/chat/${conversations[0].id}`, { replace: true });
    } else {
      // No chats exist yet
      setActiveConversationId(null);
    }
  }, [conversationId, conversations, navigate]);

  const handleNewChat = () => {
    const newConversation: Conversation = {
      id: `convo-${Date.now()}`,
      title: 'New Conversation',
      messages: [],
      createdAt: new Date(),
    };
    const updatedConversations = [newConversation, ...conversations];
    setConversations(updatedConversations);
    navigate(`/chat/${newConversation.id}`);
  };

  const handleUpdateConversation = (updatedConversation: Conversation) => {
    setConversations(prev =>
      prev.map(c => (c.id === updatedConversation.id ? updatedConversation : c))
    );
  };

  const activeConversation = conversations.find(c => c.id === activeConversationId);

  return (
    <div className="flex h-full bg-white rounded-lg shadow-sm border border-gray-200">
      <ChatHistory
        conversations={conversations}
        activeConversationId={activeConversationId}
        onNewChat={handleNewChat}
      />
      <div className="flex-1 flex flex-col">
        {activeConversation ? (
          <ChatConversation
            key={activeConversation.id}
            conversation={activeConversation}
            onConversationUpdate={handleUpdateConversation}
          />
        ) : (
           <div className="flex-1 flex items-center justify-center">
             <button
                onClick={handleNewChat}
                className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
              >
                Start a New Chat
              </button>
           </div>
        )}
      </div>
    </div>
  );
};
