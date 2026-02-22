# Plantwise

Your AI-powered plant care companion. Identify plants with your camera, get personalized care advice from the Plant Doctor, track your collection's health, and measure light levels for optimal placement.

## Features

- **Plant Identification** - Take a photo of any plant and get an instant AI-powered identification with care instructions
- **Plant Doctor** - Conversational AI that diagnoses plant issues and provides species-specific advice
- **Care Logging** - Track watering, fertilizing, pruning, repotting, and treatment events
- **Light Meter** - Measure light levels in any spot and get plant placement recommendations
- **Health Timeline** - Monitor your plant's health status over time with a visual care history
- **Plant Encyclopedia** - Browse 50+ detailed plant profiles with care guides, common problems, and pro tips

## Tech Stack

- **Framework:** React Native with Expo (SDK 54)
- **Navigation:** Expo Router (file-based routing)
- **Styling:** NativeWind (Tailwind CSS for React Native)
- **AI:** Claude Vision API (plant identification, light meter, plant doctor)
- **Storage:** AsyncStorage (local-first, no backend required)
- **Camera:** expo-camera
- **Notifications:** expo-notifications
- **Language:** TypeScript
- **Testing:** Jest with ts-jest

## Setup

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd plantwise
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with your API key:
   ```
   EXPO_PUBLIC_ANTHROPIC_API_KEY=your_anthropic_api_key_here
   ```

4. Start the development server:
   ```bash
   npx expo start
   ```

5. Run tests:
   ```bash
   npm test
   ```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `EXPO_PUBLIC_ANTHROPIC_API_KEY` | Anthropic API key for Claude Vision and chat |

## Color Palette

| Color  | Hex       | Usage                    |
|--------|-----------|--------------------------|
| Green  | `#2D6A4F` | Primary, headers, CTAs   |
| Sage   | `#D8F3DC` | Background, surfaces     |
| Brown  | `#7C5332` | Secondary text, accents  |
| Yellow | `#F4A261` | Highlights, warnings     |

## Project Structure

```
plantwise/
  app/
    _layout.tsx              # Root stack layout
    (tabs)/
      _layout.tsx            # Tab navigation (5 tabs)
      index.tsx              # My Plants grid
      encyclopedia.tsx       # Searchable plant encyclopedia
      camera.tsx             # Plant identification camera
      light.tsx              # Light meter
      settings.tsx           # App settings
    plant/[id].tsx           # Plant profile & care log
    doctor/[plantId].tsx     # Plant Doctor chat
    encyclopedia/[id].tsx    # Encyclopedia detail view
  src/
    types/index.ts           # TypeScript interfaces
    data/encyclopedia.ts     # 50 plant encyclopedia entries
    services/
      visionService.ts       # Claude Vision plant ID
      doctorService.ts       # Claude chat for plant advice
      storageService.ts      # AsyncStorage CRUD
      lightMeterService.ts   # Claude Vision light analysis
    utils/plantHelpers.ts    # Helper functions
    __tests__/
      plantHelpers.test.ts   # Unit tests
```

## Built by Igwe Studios

Powered by Claude AI.
