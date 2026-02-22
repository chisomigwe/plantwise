import {
  getHealthColor,
  getCareLevelLabel,
  daysSinceDate,
  needsWatering,
  getSeasonalTips,
  searchEncyclopedia,
} from "../utils/plantHelpers";
import { Plant } from "../types";

// Helper to create a minimal plant for testing
function createTestPlant(overrides: Partial<Plant> = {}): Plant {
  return {
    id: "test-1",
    name: "Test Plant",
    species: "Testus plantus",
    photoUri: "file://test.jpg",
    healthStatus: "good",
    careHistory: [],
    notes: "",
    addedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("getHealthColor", () => {
  it("returns green for thriving plants", () => {
    expect(getHealthColor("thriving")).toBe("#2D6A4F");
  });

  it("returns light green for good plants", () => {
    expect(getHealthColor("good")).toBe("#52B788");
  });

  it("returns yellow/orange for fair plants", () => {
    expect(getHealthColor("fair")).toBe("#F4A261");
  });

  it("returns red for struggling plants", () => {
    expect(getHealthColor("struggling")).toBe("#E63946");
  });
});

describe("getCareLevelLabel", () => {
  it("returns beginner-friendly label for easy", () => {
    expect(getCareLevelLabel("easy")).toBe("Easy - Beginner Friendly");
  });

  it("returns experience label for moderate", () => {
    expect(getCareLevelLabel("moderate")).toBe("Moderate - Some Experience");
  });

  it("returns advanced label for expert", () => {
    expect(getCareLevelLabel("expert")).toBe("Expert - Advanced Care");
  });
});

describe("daysSinceDate", () => {
  it("returns -1 for undefined date", () => {
    expect(daysSinceDate(undefined)).toBe(-1);
  });

  it("returns -1 for empty string", () => {
    expect(daysSinceDate("")).toBe(-1);
  });

  it("returns -1 for invalid date string", () => {
    expect(daysSinceDate("not-a-date")).toBe(-1);
  });

  it("returns 0 for today's date", () => {
    const today = new Date().toISOString();
    expect(daysSinceDate(today)).toBe(0);
  });

  it("returns correct number of days for past date", () => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    expect(daysSinceDate(threeDaysAgo.toISOString())).toBe(3);
  });
});

describe("needsWatering", () => {
  it("returns true for a plant that has never been watered", () => {
    const plant = createTestPlant({ lastWatered: undefined });
    expect(needsWatering(plant)).toBe(true);
  });

  it("returns false for a plant watered today with no care level", () => {
    const plant = createTestPlant({
      lastWatered: new Date().toISOString(),
    });
    expect(needsWatering(plant)).toBe(false);
  });

  it("returns true for a plant watered 15 days ago with easy care level", () => {
    const fifteenDaysAgo = new Date();
    fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);
    const plant = createTestPlant({
      lastWatered: fifteenDaysAgo.toISOString(),
      aiIdentification: {
        commonName: "Snake Plant",
        scientificName: "Dracaena trifasciata",
        family: "Asparagaceae",
        careLevel: "easy",
        light: "Low to bright indirect",
        water: "Every 2-3 weeks",
        humidity: "Low",
        temperature: "55-85°F",
        toxicity: "Mildly toxic",
        confidence: 0.95,
      },
    });
    expect(needsWatering(plant)).toBe(true);
  });

  it("returns false for a plant watered 3 days ago with expert care level", () => {
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
    const plant = createTestPlant({
      lastWatered: threeDaysAgo.toISOString(),
      aiIdentification: {
        commonName: "Calathea",
        scientificName: "Calathea ornata",
        family: "Marantaceae",
        careLevel: "expert",
        light: "Medium indirect",
        water: "Keep moist",
        humidity: "60%+",
        temperature: "65-80°F",
        toxicity: "Non-toxic",
        confidence: 0.9,
      },
    });
    expect(needsWatering(plant)).toBe(false);
  });
});

describe("getSeasonalTips", () => {
  it("returns spring tips for March (month 2)", () => {
    const tips = getSeasonalTips(2);
    expect(tips.length).toBeGreaterThan(0);
    expect(tips.some((t) => t.toLowerCase().includes("spring"))).toBe(true);
  });

  it("returns summer tips for July (month 6)", () => {
    const tips = getSeasonalTips(6);
    expect(tips.length).toBeGreaterThan(0);
    expect(
      tips.some((t) => t.toLowerCase().includes("water") || t.toLowerCase().includes("summer"))
    ).toBe(true);
  });

  it("returns fall tips for October (month 9)", () => {
    const tips = getSeasonalTips(9);
    expect(tips.length).toBeGreaterThan(0);
    expect(
      tips.some((t) => t.toLowerCase().includes("reduce") || t.toLowerCase().includes("bring"))
    ).toBe(true);
  });

  it("returns winter tips for January (month 0)", () => {
    const tips = getSeasonalTips(0);
    expect(tips.length).toBeGreaterThan(0);
    expect(
      tips.some(
        (t) =>
          t.toLowerCase().includes("sparingly") || t.toLowerCase().includes("winter")
      )
    ).toBe(true);
  });
});

describe("searchEncyclopedia", () => {
  it("returns all entries for empty query", () => {
    const results = searchEncyclopedia("");
    expect(results.length).toBe(50);
  });

  it("returns all entries for whitespace-only query", () => {
    const results = searchEncyclopedia("   ");
    expect(results.length).toBe(50);
  });

  it("finds Monstera by common name", () => {
    const results = searchEncyclopedia("Monstera");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].commonName).toBe("Monstera Deliciosa");
  });

  it("finds plants by scientific name", () => {
    const results = searchEncyclopedia("Epipremnum");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].commonName).toBe("Pothos");
  });

  it("finds plants by family name", () => {
    const results = searchEncyclopedia("Araceae");
    expect(results.length).toBeGreaterThan(0);
    // Multiple Araceae plants should be found
    expect(results.length).toBeGreaterThanOrEqual(5);
  });

  it("is case-insensitive", () => {
    const results = searchEncyclopedia("snake plant");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].commonName).toBe("Snake Plant");
  });

  it("returns empty array for nonsense query", () => {
    const results = searchEncyclopedia("xyzzyflurp");
    expect(results.length).toBe(0);
  });
});
