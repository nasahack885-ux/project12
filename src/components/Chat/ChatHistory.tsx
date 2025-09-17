import React from 'react';
import { NavLink } from 'react-router-dom';
import { PlusCircle, MessageSquare, Search } from 'lucide-react';
import { Conversation } from '../../types/argo';
import { formatDistanceToNow } from 'date-fns';

interface ChatHistoryProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onNewChat: () => void;
}

export const ChatHistory: React.FC<ChatHistoryProps> = ({
  conversations,
  activeConversationId,
  onNewChat,
}) => {
  return (
    <div className="w-80 border-r border-gray-200 flex flex-col bg-gray-50/50">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Conversations</h2>
        <button
          onClick={onNewChat}
          className="p-2 rounded-lg hover:bg-gray-200 transition-colors"
          title="New Chat"
        >
          <PlusCircle className="h-5 w-5 text-gray-600" />
        </button>
      </div>

      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search chats..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 space-y-1">
        {conversations.map(convo => (
          <NavLink
            key={convo.id}
            to={`/chat/${convo.id}`}
            className={`flex flex-col p-3 rounded-lg transition-colors ${
              activeConversationId === convo.id
                ? 'bg-primary-100'
                : 'hover:bg-gray-200'
            }`}
          >
            <div className="flex items-center space-x-3">
                <MessageSquare className={`h-4 w-4 flex-shrink-0 ${
                    activeConversationId === convo.id ? 'text-primary-600' : 'text-gray-500'
                }`} />
                <p className="text-sm font-medium text-gray-800 truncate flex-1">
                  {convo.title}
                </p>
            </div>
            <span className="text-xs text-gray-500 mt-1 ml-7">
                {formatDistanceToNow(convo.createdAt, { addSuffix: true })}
            </span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
