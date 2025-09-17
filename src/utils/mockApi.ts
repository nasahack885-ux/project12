import { ArgoFloat, ArgoProfile } from '../types/argo';
import { generateMockFloats, generateMockProfile } from '../data/mockData';

// Mock API to replace Supabase calls
class MockAPI {
  private floats: ArgoFloat[] = [];
  private profiles: Map<string, ArgoProfile[]> = new Map();

  constructor() {
    // Initialize with mock data
    this.floats = generateMockFloats(150);
    
    // Generate profiles for each float
    this.floats.forEach(float => {
      const profileCount = Math.floor(Math.random() * 5) + 1; // 1-5 profiles per float
      const profiles = Array.from({ length: profileCount }, () => generateMockProfile(float.id));
      this.profiles.set(float.id, profiles);
    });
  }

  // Simulate async database calls
  async getFloats(): Promise<{ data: ArgoFloat[]; error: null }> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Ensure all floats have valid coordinates
    const validFloats = this.floats.map(float => ({
      ...float,
      latitude: typeof float.latitude === 'number' ? float.latitude : 0,
      longitude: typeof float.longitude === 'number' ? float.longitude : 0,
    }));
    
    return { data: validFloats, error: null };
  }

  async getFloatStatistics(): Promise<{ data: any[]; error: null }> {
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const stats = {
      active_floats: this.floats.filter(f => f.status === 'active').length,
      bgc_floats: this.floats.filter(f => f.hasBGC).length,
      total_floats: this.floats.length,
    };
    
    return { data: [stats], error: null };
  }

  async getLatestProfile(floatId: string): Promise<{ data: any; error: null }> {
    await new Promise(resolve => setTimeout(resolve, 400));
    
    const profiles = this.profiles.get(floatId) || [];
    if (profiles.length === 0) {
      return { data: null, error: null };
    }

    const latestProfile = profiles[profiles.length - 1];
    
    // Mock the joined data structure from Supabase
    const mockData = {
      ...latestProfile,
      argo_measurements: [{
        pressures: latestProfile.pressures,
        temperatures: latestProfile.temperatures,
        salinities: latestProfile.salinities,
        oxygens: latestProfile.oxygens,
      }]
    };
    
    return { data: mockData, error: null };
  }
}

export const mockApi = new MockAPI();
