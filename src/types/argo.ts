// Core ARGO data types (no longer tied to database schema)
export interface ArgoFloat {
  id: string;
  wmo: string;
  status: 'active' | 'inactive' | 'maintenance';
  lastUpdate: Date;
  cycleNumber: number;
  platform: string;
  institution: string;
  hasBGC: boolean;
  latitude: number;
  longitude: number;
}

export interface ArgoProfile {
  id: string;
  floatId: string;
  cycle: number;
  date: Date;
  latitude: number;
  longitude: number;
  qcFlags: number[];
  pressures: number[];
  temperatures: number[];
  salinities: number[];
  oxygens?: number[];
  chlorophylls?: number[];
}

export type ChartType = 'time-series' | 'ts-diagram' | 'bar';

export interface AiChart {
  type: ChartType;
  data: any[];
  xKey: string;
  yKey: string;
  xLabel?: string;
  yLabel?: string;
  xUnit?: string;
  yUnit?: string;
  color: string;
}

export interface AiResponse {
  summary: string;
  statistics: string;
  visualization: string;
  chart?: AiChart;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
}
