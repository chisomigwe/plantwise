import { LightReading } from "../types";

const API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY;
const API_URL = "https://api.anthropic.com/v1/messages";

/**
 * Estimates the light level in a photo using Claude Vision.
 * Analyzes brightness, shadows, and light quality to estimate lux and
 * provide plant placement recommendations.
 */
export async function estimateLightLevel(
  base64Image: string
): Promise<LightReading> {
  if (!API_KEY) {
    throw new Error(
      "Anthropic API key not configured. Set EXPO_PUBLIC_ANTHROPIC_API_KEY in .env"
    );
  }

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: "image/jpeg",
                data: base64Image,
              },
            },
            {
              type: "text",
              text: `You are a plant lighting expert. Analyze this photo to estimate the light conditions in this space for growing plants.

Consider:
- Overall brightness of the scene
- Presence of windows and their direction
- Shadows (sharp = direct sun, soft = indirect light)
- Artificial lighting present
- Distance from light sources
- Time of day indicators

Respond ONLY with a valid JSON object (no markdown, no code fences):
{
  "level": "low" | "medium" | "bright" | "direct",
  "lux": estimated lux value as a number (low: 50-200, medium: 200-1000, bright: 1000-5000, direct: 5000-100000),
  "recommendation": "A 2-3 sentence recommendation about which types of plants would thrive in this light level, and any suggestions to improve the lighting for plants."
}

Light level guide:
- "low": Dark corners, rooms far from windows (50-200 lux). Suitable for ZZ plants, snake plants, pothos.
- "medium": Near a north-facing window or a few feet from bright windows (200-1000 lux). Suitable for most tropical foliage plants.
- "bright": Near east/west windows or a few feet from south windows (1000-5000 lux). Suitable for most houseplants, some flowering plants.
- "direct": Direct sunlight, right at a south-facing window (5000+ lux). Suitable for cacti, succulents, herbs, and sun-loving plants.`,
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(
      `Claude API error (${response.status}): ${errorBody}`
    );
  }

  const data = await response.json();
  const textContent = data.content?.find(
    (block: { type: string }) => block.type === "text"
  );

  if (!textContent?.text) {
    throw new Error("No response received from light analysis");
  }

  try {
    const reading: LightReading = JSON.parse(textContent.text.trim());
    return reading;
  } catch {
    throw new Error(
      "Failed to parse light level response. The AI returned an unexpected format."
    );
  }
}
