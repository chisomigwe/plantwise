import { Plant, EncyclopediaEntry } from "../types";
import { encyclopediaData } from "../data/encyclopedia";

/**
 * Returns the hex color associated with a plant's health status.
 */
export function getHealthColor(
  status: Plant["healthStatus"]
): string {
  switch (status) {
    case "thriving":
      return "#2D6A4F";
    case "good":
      return "#52B788";
    case "fair":
      return "#F4A261";
    case "struggling":
      return "#E63946";
    default:
      return "#999999";
  }
}

/**
 * Returns a human-readable label for a care level.
 */
export function getCareLevelLabel(
  level: "easy" | "moderate" | "expert"
): string {
  switch (level) {
    case "easy":
      return "Easy - Beginner Friendly";
    case "moderate":
      return "Moderate - Some Experience";
    case "expert":
      return "Expert - Advanced Care";
    default:
      return "Unknown";
  }
}

/**
 * Calculates the number of days since a given ISO date string.
 * Returns -1 if the date string is invalid or empty.
 */
export function daysSinceDate(dateStr: string | undefined): number {
  if (!dateStr) return -1;
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return -1;
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Determines if a plant likely needs watering based on its species
 * care level and days since last watered.
 *
 * General heuristics:
 * - Easy (drought-tolerant): > 14 days
 * - Moderate: > 7 days
 * - Expert (moisture-loving): > 4 days
 * - No care level info: > 7 days (default)
 */
export function needsWatering(plant: Plant): boolean {
  const days = daysSinceDate(plant.lastWatered);
  if (days === -1) return true; // Never watered or unknown

  const careLevel = plant.aiIdentification?.careLevel;
  switch (careLevel) {
    case "easy":
      return days > 14;
    case "moderate":
      return days > 7;
    case "expert":
      return days > 4;
    default:
      return days > 7;
  }
}

/**
 * Returns seasonal plant care tips based on the month (0-11).
 */
export function getSeasonalTips(month: number): string[] {
  if (month >= 2 && month <= 4) {
    // Spring (March - May)
    return [
      "Spring is here! Resume regular fertilizing for your plants.",
      "Increase watering frequency as daylight hours lengthen.",
      "This is the best time to repot root-bound plants.",
      "Check for new growth and prune dead or damaged stems.",
      "Start hardening off indoor plants you want to move outside.",
    ];
  } else if (month >= 5 && month <= 7) {
    // Summer (June - August)
    return [
      "Water more frequently — heat and sun increase water needs.",
      "Watch for pests like spider mites, aphids, and mealybugs.",
      "Move sensitive plants away from intense afternoon sun.",
      "Fertilize regularly to support active summer growth.",
      "Group humidity-loving plants together to create microclimates.",
    ];
  } else if (month >= 8 && month <= 10) {
    // Fall (September - November)
    return [
      "Reduce watering as growth slows and days shorten.",
      "Bring outdoor plants inside before nighttime temperatures drop below 55°F.",
      "Stop fertilizing most plants as they prepare for dormancy.",
      "Check plants for hitchhiker pests before bringing them indoors.",
      "Clean windows to maximize available light during shorter days.",
    ];
  } else {
    // Winter (December - February)
    return [
      "Water sparingly — most plants need much less water in winter.",
      "Avoid placing plants near cold drafts or heating vents.",
      "Increase humidity with pebble trays or humidifiers in heated rooms.",
      "Hold off on repotting until spring when growth resumes.",
      "Consider supplemental grow lights if natural light is insufficient.",
    ];
  }
}

/**
 * Searches the encyclopedia data by common name, scientific name,
 * or family. Case-insensitive partial matching.
 */
export function searchEncyclopedia(query: string): EncyclopediaEntry[] {
  if (!query || query.trim().length === 0) return encyclopediaData;

  const lowerQuery = query.toLowerCase().trim();

  return encyclopediaData.filter(
    (entry) =>
      entry.commonName.toLowerCase().includes(lowerQuery) ||
      entry.scientificName.toLowerCase().includes(lowerQuery) ||
      entry.family.toLowerCase().includes(lowerQuery)
  );
}
