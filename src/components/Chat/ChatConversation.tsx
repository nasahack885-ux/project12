import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, User, Bot, Square } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatMessage, Conversation } from '../../types/argo';
import { streamChatResponse } from '../../utils/gemini';
import { ChatWelcome } from './ChatWelcome';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import clsx from 'clsx';

interface ChatConversationProps {
  conversation: Conversation;
  onConversationUpdate: (conversation: Conversation) => void;
}

export const ChatConversation: React.FC<ChatConversationProps> = ({ conversation, onConversationUpdate }) => {
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(scrollToBottom, [conversation.messages, isGenerating, scrollToBottom]);

  const handleSendMessage = async (messageText: string) => {
    if (!messageText.trim() || isGenerating) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    };

    const newTitle = conversation.messages.length === 0 ? messageText : conversation.title;
    let updatedConversation: Conversation = {
      ...conversation,
      title: newTitle,
      messages: [...conversation.messages, userMessage],
    };
    onConversationUpdate(updatedConversation);
    setInput('');
    setIsGenerating(true);

    try {
      abortControllerRef.current = new AbortController();
      const stream = await streamChatResponse(updatedConversation.messages.slice(0, -1), messageText);
      
      const modelMessage: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: 'model',
        content: '',
        timestamp: new Date(),
      };
      updatedConversation = { ...updatedConversation, messages: [...updatedConversation.messages, modelMessage] };
      onConversationUpdate(updatedConversation);

      for await (const chunk of stream.stream) {
        if (abortControllerRef.current.signal.aborted) {
          console.log('Stream aborted');
          break;
        }
        const chunkText = chunk.text();
        modelMessage.content += chunkText;
        onConversationUpdate({ ...updatedConversation });
      }
    } catch (error) {
      console.error('Error streaming response:', error);
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'model',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      onConversationUpdate({ ...conversation, messages: [...conversation.messages, errorMessage] });
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const handleStopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">{conversation.title}</h3>
        <p className="text-sm text-gray-500">Powered by Gemini</p>
      </header>

      <div className="flex-1 p-4 sm:p-6 overflow-y-auto">
        {conversation.messages.length === 0 ? (
          <ChatWelcome onSelectQuery={handleSendMessage} />
        ) : (
          <AnimatePresence>
            {conversation.messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex mb-6 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start max-w-[90%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${
                    message.role === 'user' ? 'bg-primary-500 ml-3' : 'bg-gray-700 mr-3'
                  }`}>
                    {message.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                  </div>
                  <div className={clsx(
                    'rounded-lg px-4 py-3 prose prose-sm max-w-none',
                    message.role === 'user' 
                      ? 'bg-primary-500 text-white prose-invert' 
                      : 'bg-white text-gray-800 border border-gray-200'
                  )}>
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
        {isGenerating && conversation.messages[conversation.messages.length - 1]?.role === 'model' && (
          <div className="flex justify-start mb-4">
            <div className="flex items-start">
              <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center mr-3"><Bot className="w-4 h-4 text-white" /></div>
              <div className="bg-white border border-gray-200 rounded-lg p-3 flex items-center space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.4s]"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-gray-200 p-4 bg-white">
        {isGenerating && (
          <div className="flex justify-center mb-2">
            <button
              onClick={handleStopGenerating}
              className="px-3 py-1 text-sm border border-gray-300 rounded-full flex items-center space-x-2 hover:bg-gray-100"
            >
              <Square className="w-3 h-3" />
              <span>Stop generating</span>
            </button>
          </div>
        )}
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage(input)}
            placeholder="Ask about ARGO data..."
            className="flex-1 px-4 py-2 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            disabled={isGenerating}
          />
          <button
            onClick={() => handleSendMessage(input)}
            disabled={!input.trim() || isGenerating}
            className="p-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:bg-primary-300"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
