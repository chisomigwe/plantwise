import { PlantIdentification } from "../types";

const API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY;
const API_URL = "https://api.anthropic.com/v1/messages";

/**
 * Identifies a plant from a base64-encoded image using Claude Vision.
 * Returns structured plant identification data including care information.
 */
export async function identifyPlant(
  base64Image: string
): Promise<PlantIdentification> {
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
              text: `You are a botanist expert. Identify this plant and provide detailed care information.

Respond ONLY with a valid JSON object in this exact format (no markdown, no code fences, just JSON):
{
  "commonName": "Common Name",
  "scientificName": "Scientific name in italics format",
  "family": "Plant family name",
  "careLevel": "easy" | "moderate" | "expert",
  "light": "Light requirements description",
  "water": "Watering instructions",
  "humidity": "Humidity preferences",
  "temperature": "Temperature range in °F",
  "toxicity": "Toxicity information for pets and humans",
  "confidence": 0.0 to 1.0
}

If you cannot identify the plant or the image does not contain a plant, return:
{
  "commonName": "Unknown Plant",
  "scientificName": "Unknown",
  "family": "Unknown",
  "careLevel": "moderate",
  "light": "Bright indirect light",
  "water": "Water when top inch of soil is dry",
  "humidity": "Average household humidity",
  "temperature": "60-80°F",
  "toxicity": "Unknown - exercise caution",
  "confidence": 0.0
}`,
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
    throw new Error("No text response received from Claude Vision API");
  }

  try {
    const identification: PlantIdentification = JSON.parse(
      textContent.text.trim()
    );
    return identification;
  } catch {
    throw new Error(
      "Failed to parse plant identification response. The AI returned an unexpected format."
    );
  }
}
