import React from 'react';
import { BarChart3, FileText, TrendingUp, Bot } from 'lucide-react';
import { motion } from 'framer-motion';
import { AiResponse } from '../../types/argo';
import { AiChartRenderer } from './AiChartRenderer';

interface AiResponseMessageProps {
  response: AiResponse;
}

export const AiResponseMessage: React.FC<AiResponseMessageProps> = ({ response }) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center text-sm font-semibold text-gray-600">
        <Bot className="w-4 h-4 mr-2 text-gray-500" />
        <span>AI Assistant</span>
        <img src="https://www.gstatic.com/lamda/images/gemini_sparkle_v002_d4735339ff62a5c3950b991393f21993.svg" alt="Gemini" className="w-4 h-4 ml-1" />
      </div>

      {response.summary && (
        <div>
          <h4 className="text-sm font-semibold text-gray-800 mb-1 flex items-center">
            <FileText className="h-4 w-4 mr-2 text-primary-500 flex-shrink-0" />
            Summary
          </h4>
          <p className="text-sm text-gray-700 pl-6">{response.summary}</p>
        </div>
      )}
      
      {response.statistics && (
        <div>
          <h4 className="text-sm font-semibold text-gray-800 mb-1 flex items-center">
            <TrendingUp className="h-4 w-4 mr-2 text-primary-500 flex-shrink-0" />
            Statistics
          </h4>
          <p className="text-sm text-gray-700 pl-6">{response.statistics}</p>
        </div>
      )}

      {response.visualization && (
        <div>
          <h4 className="text-sm font-semibold text-gray-800 mb-1 flex items-center">
            <BarChart3 className="h-4 w-4 mr-2 text-primary-500 flex-shrink-0" />
            Visualization
          </h4>
          <p className="text-sm text-gray-700 pl-6">{response.visualization}</p>
        </div>
      )}

      {response.chart && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="mt-4 pl-1 sm:pl-6 -mr-1"
        >
          <AiChartRenderer chart={response.chart} />
        </motion.div>
      )}
    </div>
  );
};
