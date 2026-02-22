import AsyncStorage from "@react-native-async-storage/async-storage";
import { Plant, CareEvent, CollectionStats } from "../types";

const PLANTS_KEY = "@plantwise_plants";

/**
 * Retrieves all plants from AsyncStorage.
 */
export async function getPlants(): Promise<Plant[]> {
  try {
    const data = await AsyncStorage.getItem(PLANTS_KEY);
    if (!data) return [];
    return JSON.parse(data) as Plant[];
  } catch (error) {
    console.error("Error reading plants from storage:", error);
    return [];
  }
}

/**
 * Saves a new plant to storage.
 */
export async function savePlant(plant: Plant): Promise<void> {
  try {
    const plants = await getPlants();
    plants.push(plant);
    await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(plants));
  } catch (error) {
    console.error("Error saving plant:", error);
    throw new Error("Failed to save plant to storage");
  }
}

/**
 * Updates an existing plant in storage by ID.
 */
export async function updatePlant(updatedPlant: Plant): Promise<void> {
  try {
    const plants = await getPlants();
    const index = plants.findIndex((p) => p.id === updatedPlant.id);
    if (index === -1) {
      throw new Error(`Plant with ID ${updatedPlant.id} not found`);
    }
    plants[index] = updatedPlant;
    await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(plants));
  } catch (error) {
    console.error("Error updating plant:", error);
    throw error;
  }
}

/**
 * Deletes a plant from storage by ID.
 */
export async function deletePlant(plantId: string): Promise<void> {
  try {
    const plants = await getPlants();
    const filtered = plants.filter((p) => p.id !== plantId);
    await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error("Error deleting plant:", error);
    throw new Error("Failed to delete plant from storage");
  }
}

/**
 * Adds a care event to a specific plant.
 */
export async function addCareEvent(
  plantId: string,
  event: CareEvent
): Promise<void> {
  try {
    const plants = await getPlants();
    const plant = plants.find((p) => p.id === plantId);
    if (!plant) {
      throw new Error(`Plant with ID ${plantId} not found`);
    }

    plant.careHistory.push(event);

    // Update last care dates based on event type
    switch (event.type) {
      case "water":
        plant.lastWatered = event.date;
        break;
      case "fertilize":
        plant.lastFertilized = event.date;
        break;
      case "prune":
        plant.lastPruned = event.date;
        break;
    }

    const index = plants.findIndex((p) => p.id === plantId);
    plants[index] = plant;
    await AsyncStorage.setItem(PLANTS_KEY, JSON.stringify(plants));
  } catch (error) {
    console.error("Error adding care event:", error);
    throw error;
  }
}

/**
 * Computes collection statistics across all plants.
 */
export async function getCollectionStats(): Promise<CollectionStats> {
  try {
    const plants = await getPlants();
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const healthBreakdown: Record<string, number> = {
      thriving: 0,
      good: 0,
      fair: 0,
      struggling: 0,
    };

    let careEvents7d = 0;
    const speciesSet = new Set<string>();

    for (const plant of plants) {
      healthBreakdown[plant.healthStatus] =
        (healthBreakdown[plant.healthStatus] || 0) + 1;
      speciesSet.add(plant.species);

      for (const event of plant.careHistory) {
        if (new Date(event.date) >= sevenDaysAgo) {
          careEvents7d++;
        }
      }
    }

    return {
      totalPlants: plants.length,
      healthBreakdown,
      careEvents7d,
      speciesCount: speciesSet.size,
    };
  } catch (error) {
    console.error("Error computing collection stats:", error);
    return {
      totalPlants: 0,
      healthBreakdown: {},
      careEvents7d: 0,
      speciesCount: 0,
    };
  }
}

/**
 * Clears all plant data from storage.
 */
export async function clearAllData(): Promise<void> {
  try {
    await AsyncStorage.removeItem(PLANTS_KEY);
  } catch (error) {
    console.error("Error clearing data:", error);
    throw new Error("Failed to clear plant data");
  }
}
