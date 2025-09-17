import React from 'react';
import { Waves, Zap, Compass, BarChart } from 'lucide-react';

interface ChatWelcomeProps {
  onSelectQuery: (query: string) => void;
}

const suggestionCards = [
  {
    icon: Compass,
    title: "Compare regions",
    query: "Compare temperature in the Arabian Sea vs. Bay of Bengal during summer."
  },
  {
    icon: Zap,
    title: "Find active floats",
    query: "Show active BGC floats in the Indian Ocean."
  },
  {
    icon: BarChart,
    title: "Analyze parameters",
    query: "What is the correlation between temperature and salinity in the North Atlantic?"
  },
  {
    icon: Waves,
    title: "Explain a concept",
    query: "Explain what a T-S diagram is used for."
  }
];

export const ChatWelcome: React.FC<ChatWelcomeProps> = ({ onSelectQuery }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
      <div className="flex items-center space-x-3 mb-4">
        <Waves className="h-12 w-12 text-primary-500" />
        <div>
            <h1 className="text-3xl font-bold text-gray-900">FloatChat</h1>
            <p className="text-sm text-gray-500">AI Assistant powered by Google Gemini</p>
        </div>
      </div>
      
      <h2 className="text-2xl font-semibold text-gray-800 mt-6">How can I help you today?</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8 w-full max-w-3xl">
        {suggestionCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <button
              key={index}
              onClick={() => onSelectQuery(card.query)}
              className="p-4 bg-white rounded-lg border border-gray-200 hover:border-primary-400 hover:shadow-lg transition-all text-left flex items-start space-x-4"
            >
              <div className="p-2 bg-primary-50 rounded-full">
                <Icon className="h-5 w-5 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">{card.title}</h3>
                <p className="text-sm text-gray-500">{card.query}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
