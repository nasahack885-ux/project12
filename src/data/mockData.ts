import { faker } from '@faker-js/faker';
import { ArgoFloat, ArgoProfile, AiResponse, AiChart } from '../types/argo';

// Generate mock ARGO floats
export const generateMockFloats = (count: number = 50): ArgoFloat[] => {
  return Array.from({ length: count }, () => ({
    id: faker.string.uuid(),
    wmo: faker.number.int({ min: 1900000, max: 7999999 }).toString(),
    latitude: faker.number.float({ min: -80, max: 80, fractionDigits: 4 }),
    longitude: faker.number.float({ min: -180, max: 180, fractionDigits: 4 }),
    status: faker.helpers.arrayElement(['active', 'inactive', 'maintenance']),
    lastUpdate: faker.date.recent({ days: 30 }),
    cycleNumber: faker.number.int({ min: 1, max: 300 }),
    platform: faker.helpers.arrayElement(['APEX', 'NOVA', 'SOLO', 'NAVIS']),
    institution: faker.helpers.arrayElement(['CSIRO', 'NOAA', 'IFREMER', 'JMA', 'INCOIS']),
    hasBGC: faker.datatype.boolean({ probability: 0.3 })
  }));
};

// Generate mock profile data
export const generateMockProfile = (floatId: string): ArgoProfile => {
  const depths = Array.from({ length: 50 }, (_, i) => i * 40); // 0-2000m
  
  return {
    id: faker.string.uuid(),
    floatId,
    cycle: faker.number.int({ min: 1, max: 300 }),
    date: faker.date.recent({ days: 30 }),
    latitude: faker.number.float({ min: -80, max: 80, fractionDigits: 4 }),
    longitude: faker.number.float({ min: -180, max: 180, fractionDigits: 4 }),
    pressures: depths,
    temperatures: depths.map(d => 25 - (d / 100) + faker.number.float({ min: -2, max: 2, fractionDigits: 2 })),
    salinities: depths.map(d => 35 + (d / 1000) + faker.number.float({ min: -0.5, max: 0.5, fractionDigits: 3 })),
    oxygens: depths.map(d => 250 - (d / 10) + faker.number.float({ min: -20, max: 20, fractionDigits: 1 })),
    chlorophylls: depths.slice(0, 20).map(d => Math.max(0, 2 - (d / 50) + faker.number.float({ min: -0.5, max: 0.5, fractionDigits: 2 }))),
    qcFlags: depths.map(() => faker.helpers.arrayElement([1, 1, 1, 1, 2, 3])) // Most good quality
  };
};

export const getMockAiResponse = (query: string): AiResponse => {
  const lowerQuery = query.toLowerCase();

  if (lowerQuery.includes('hello') || lowerQuery.includes('hi')) {
    return {
      summary: "Hello! I am FloatChat, an AI assistant for oceanographic data exploration. I can help you analyze ARGO float datasets. How can I assist you today?",
      statistics: "You can ask about temperature, salinity, pressure, depth, time, and location.",
      visualization: "Try asking: 'Show me temperature trends in the North Atlantic'.",
    };
  }
  
  if (lowerQuery.includes('salinity')) {
    const chartData = Array.from({ length: 31 }, (_, i) => ({
      date: `Jul ${i + 1}`,
      salinity: faker.number.float({ min: 30.5, max: 33.5, fractionDigits: 2 }),
    }));

    return {
      summary: `Salinity levels in the Bay of Bengal during July 2023 ranged from ${faker.number.float({ min: 28, max: 30, fractionDigits: 1 })} to ${faker.number.float({ min: 33, max: 35, fractionDigits: 1 })} PSU, with fresher water near river inflows.`,
      statistics: `Mean salinity = ${faker.number.float({ min: 31, max: 32, fractionDigits: 1 })} PSU, Std Dev = ${faker.number.float({ min: 1.5, max: 2.0, fractionDigits: 1 })} PSU.`,
      visualization: 'Time-series line chart of salinity vs. date (July 1–31, 2023).',
      chart: {
        type: 'time-series',
        data: chartData,
        xKey: 'date',
        yKey: 'salinity',
        xLabel: 'Date',
        yLabel: 'Salinity',
        yUnit: 'PSU',
        color: '#3b82f6',
      }
    };
  }

  if (lowerQuery.includes('temperature')) {
    const chartData = Array.from({ length: 10 }, (_, i) => ({
      year: `${2014 + i}`,
      anomaly: faker.number.float({ min: 0.5, max: 1.3, fractionDigits: 2 }),
    }));
    return {
      summary: "Global sea surface temperature shows a clear seasonal cycle, with anomalies indicating long-term warming trends over the last decade.",
      statistics: `Mean Temperature = ${faker.number.float({ min: 15, max: 17, fractionDigits: 1 })} °C, Max = ${faker.number.float({ min: 30, max: 32, fractionDigits: 1 })} °C, Anomaly = +${faker.number.float({ min: 0.8, max: 1.2, fractionDigits: 2 })} °C.`,
      visualization: 'Line chart showing global sea surface temperature anomalies over the last 10 years.',
      chart: {
        type: 'time-series',
        data: chartData,
        xKey: 'year',
        yKey: 'anomaly',
        xLabel: 'Year',
        yLabel: 'Anomaly',
        yUnit: '°C',
        color: '#ef4444',
      }
    };
  }

  if (lowerQuery.includes('t-s diagram') || lowerQuery.includes('correlation')) {
    const chartData = Array.from({ length: 100 }, () => ({
      temperature: faker.number.float({ min: 5, max: 20, fractionDigits: 2 }),
      salinity: faker.number.float({ min: 34, max: 36, fractionDigits: 2 }),
    }));
    return {
      summary: "The Temperature-Salinity (T-S) diagram for the North Atlantic reveals distinct water masses, including the warm, salty North Atlantic Central Water and the colder, fresher Labrador Sea Water.",
      statistics: "Data points clustered around 10-18°C and 35.5-36.5 PSU indicate dominant water masses.",
      visualization: "T-S scatter plot with density contours for the North Atlantic region.",
      chart: {
        type: 'ts-diagram',
        data: chartData,
        xKey: 'temperature',
        yKey: 'salinity',
        xLabel: 'Temperature',
        yLabel: 'Salinity',
        xUnit: '°C',
        yUnit: 'PSU',
        color: '#8b5cf6',
      }
    };
  }

  if (lowerQuery.includes('floats') || lowerQuery.includes('indian ocean')) {
    const chartData = [
      { name: 'Active', count: faker.number.int({ min: 450, max: 550 }) },
      { name: 'BGC', count: faker.number.int({ min: 120, max: 180 }) },
      { name: 'Inactive', count: faker.number.int({ min: 50, max: 80 }) },
    ];
    return {
      summary: `There are currently ${faker.number.int({ min: 600, max: 700 })} total ARGO floats cataloged in the Indian Ocean, with a high concentration in the Arabian Sea and Bay of Bengal.`,
      statistics: `Active Floats = ${chartData[0].count}, BGC-Equipped = ${chartData[1].count}, Reporting in last 24h = ${faker.number.int({ min: 300, max: 400 })}.`,
      visualization: 'Bar chart displaying the breakdown of float status in the Indian Ocean.',
      chart: {
        type: 'bar',
        data: chartData,
        xKey: 'name',
        yKey: 'count',
        xLabel: 'Count',
        yLabel: 'Category',
        color: '#10b981',
      }
    };
  }

  return {
    summary: "Your query is a bit broad. Could you please provide more specific details?",
    statistics: "For example, specify a parameter (temperature, salinity), a region (e.g., North Pacific), and a time frame (e.g., last 6 months).",
    visualization: "This will help me generate a more accurate and useful visualization for you.",
  };
};
