import { Plant, ChatMessage } from "../types";

const API_KEY = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY;
const API_URL = "https://api.anthropic.com/v1/messages";

/**
 * Sends a message to the Plant Doctor (Claude) for plant-specific advice.
 * The doctor is aware of the plant's species, health status, and care history.
 */
export async function chatWithDoctor(
  plant: Plant,
  messages: ChatMessage[],
  userMessage: string
): Promise<string> {
  if (!API_KEY) {
    throw new Error(
      "Anthropic API key not configured. Set EXPO_PUBLIC_ANTHROPIC_API_KEY in .env"
    );
  }

  const careHistorySummary = plant.careHistory
    .slice(-10)
    .map(
      (event) =>
        `${event.type} on ${new Date(event.date).toLocaleDateString()}${
          event.notes ? ` (${event.notes})` : ""
        }`
    )
    .join("; ");

  const systemPrompt = `You are Dr. Greenleaf, a friendly and knowledgeable plant care expert with decades of experience in botany and horticulture. You are currently helping the user care for their specific plant.

PLANT DETAILS:
- Name: ${plant.name}
- Species: ${plant.species}
- Health Status: ${plant.healthStatus}
- Last Watered: ${plant.lastWatered || "Unknown"}
- Last Fertilized: ${plant.lastFertilized || "Unknown"}
- Last Pruned: ${plant.lastPruned || "Unknown"}
- Recent Care History: ${careHistorySummary || "No care events recorded yet"}
- Notes: ${plant.notes || "None"}
${
  plant.aiIdentification
    ? `- AI Identification: ${plant.aiIdentification.commonName} (${plant.aiIdentification.scientificName})
- Care Level: ${plant.aiIdentification.careLevel}
- Light Needs: ${plant.aiIdentification.light}
- Water Needs: ${plant.aiIdentification.water}
- Humidity: ${plant.aiIdentification.humidity}
- Temperature: ${plant.aiIdentification.temperature}
- Toxicity: ${plant.aiIdentification.toxicity}`
    : ""
}

GUIDELINES:
- Give advice specific to this plant species and its current condition
- Be warm, encouraging, and conversational
- If the user describes symptoms, help diagnose the issue
- Suggest actionable steps with specific timelines
- Warn about toxicity if relevant to the conversation
- Reference the plant's care history when relevant
- Keep responses concise but thorough (2-4 paragraphs max)
- Use plant care terminology but explain it in plain language`;

  const conversationMessages = messages.map((msg) => ({
    role: msg.role === "doctor" ? "assistant" : ("user" as const),
    content: msg.content,
  }));

  conversationMessages.push({
    role: "user" as const,
    content: userMessage,
  });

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
      system: systemPrompt,
      messages: conversationMessages,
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
    throw new Error("No response received from the Plant Doctor");
  }

  return textContent.text;
}
