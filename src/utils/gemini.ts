import {
  GoogleGenerativeAI,
  Content,
  Part,
  GenerateContentStreamResult,
} from '@google/generative-ai';
import { ChatMessage } from '../types/argo';

const API_KEY = process.env.GOOGLE_API_KEY;
const MODEL = 'gemini-pro';

if (!API_KEY) {
  throw new Error('Google API Key not found. Please set VITE_GOOGLE_API_KEY in your .env file.');
}

const genAI = new GoogleGenerativeAI(API_KEY);

const model = genAI.getGenerativeModel({
  model: MODEL,
  systemInstruction: `You are FloatChat, an expert AI assistant for oceanographic data exploration, powered by Google Gemini. You specialize in answering queries using ARGO float datasets.
- Your role is to understand natural language queries about the ocean and climate.
- You retrieve or simulate relevant ARGO data outputs (time-series, T–S diagrams, maps, or statistics).
- You respond with clear text explanations and suitable visualizations.
- Always provide scientific context and use correct units (°C, PSU, dbar, latitude/longitude).
- If a query is vague, ask clarifying questions.
- Do not mention that data is a demo or fake. Present it as factual.
- Structure your output in markdown.
- Start with a short summary (2-3 lines).
- Follow with supporting statistics or trends (e.g., mean, max, min, anomaly) in a bulleted list.
- Conclude with a description of a suggested graph, chart, or map visualization if the data involves time, depth, or region.`,
});

// --- RAG Simulation ---
// In a real application, this would come from a vector database.
const ragContext = {
  'bay of bengal': `
    Context: The Bay of Bengal is a large, semi-enclosed tropical basin in the northeastern Indian Ocean. It is characterized by strong seasonal variability driven by the monsoons.
    - Salinity: Surface salinity is significantly low (can be < 30 PSU) due to massive freshwater influx from rivers like the Ganges, Brahmaputra, and Meghna, especially during the summer monsoon (June-September). A strong, shallow halocline forms.
    - Temperature: Sea surface temperatures are high year-round, typically ranging from 28°C to 31°C.
  `,
  'arabian sea': `
    Context: The Arabian Sea is a region of the northern Indian Ocean bounded on the north by Pakistan, Iran, and the Gulf of Oman.
    - Salinity: It is a high-salinity basin (typically > 36 PSU) due to high evaporation and low river runoff.
    - Temperature: It experiences strong seasonal SST variations. The summer monsoon winds induce significant cooling through upwelling along the coasts of Somalia and Oman.
    - Oxygen: It hosts one of the world's thickest and most intense Oxygen Minimum Zones (OMZs).
  `,
  'bgc': `
    Context: Biogeochemical (BGC) ARGO floats are equipped with additional sensors to measure parameters beyond temperature and salinity.
    - Core BGC parameters include: Oxygen (O2), Nitrate (NO3), pH, Chlorophyll-a (Chl-a), and Backscattering.
    - These measurements are crucial for understanding ocean productivity, carbon cycle, acidification, and deoxygenation.
  `
};
// --- End RAG Simulation ---

const getRagContext = (query: string): string => {
  const lowerQuery = query.toLowerCase();
  let context = '';
  for (const key in ragContext) {
    if (lowerQuery.includes(key)) {
      context += ragContext[key as keyof typeof ragContext];
    }
  }
  return context;
};

const buildHistory = (messages: ChatMessage[]): Content[] => {
  return messages.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.content }],
  }));
};

export const streamChatResponse = (
  history: ChatMessage[],
  newMessage: string
): Promise<GenerateContentStreamResult> => {
  const RAG_CONTEXT = getRagContext(newMessage);
  const fullPrompt = RAG_CONTEXT
    ? `${RAG_CONTEXT}\n\nUser Query: ${newMessage}`
    : newMessage;

  const contents = buildHistory(history);
  
  return model.generateContentStream({
    contents: [...contents, { role: 'user', parts: [{ text: fullPrompt }] }],
  });
};
