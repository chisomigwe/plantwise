export interface Plant {
  id: string;
  name: string;
  species: string;
  nickname?: string;
  photoUri: string;
  healthStatus: "thriving" | "good" | "fair" | "struggling";
  lastWatered?: string;
  lastFertilized?: string;
  lastPruned?: string;
  aiIdentification?: PlantIdentification;
  careHistory: CareEvent[];
  notes: string;
  addedAt: string;
}

export interface PlantIdentification {
  commonName: string;
  scientificName: string;
  family: string;
  careLevel: "easy" | "moderate" | "expert";
  light: string;
  water: string;
  humidity: string;
  temperature: string;
  toxicity: string;
  confidence: number;
}

export interface CareEvent {
  id: string;
  type: "water" | "fertilize" | "prune" | "repot" | "treat";
  date: string;
  notes?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "doctor";
  content: string;
  timestamp: string;
}

export interface EncyclopediaEntry {
  id: string;
  commonName: string;
  scientificName: string;
  family: string;
  description: string;
  careLevel: "easy" | "moderate" | "expert";
  light: string;
  water: string;
  humidity: string;
  temperature: string;
  soil: string;
  fertilizer: string;
  toxicity: string;
  commonProblems: string[];
  tips: string[];
}

export interface CollectionStats {
  totalPlants: number;
  healthBreakdown: Record<string, number>;
  careEvents7d: number;
  speciesCount: number;
}

export interface LightReading {
  level: "low" | "medium" | "bright" | "direct";
  lux: number;
  recommendation: string;
}
