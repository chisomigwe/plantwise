import { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { estimateLightLevel } from "../../src/services/lightMeterService";
import { LightReading } from "../../src/types";

export default function LightMeterScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [measuring, setMeasuring] = useState(false);
  const [reading, setReading] = useState<LightReading | null>(null);

  if (!permission) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#D8F3DC",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color="#2D6A4F" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#D8F3DC",
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 40,
        }}
      >
        <Text style={{ fontSize: 48, marginBottom: 16 }}>
          {"\u2600\uFE0F"}
        </Text>
        <Text
          style={{
            fontSize: 18,
            fontWeight: "bold",
            color: "#2D6A4F",
            textAlign: "center",
            marginBottom: 8,
          }}
        >
          Camera Access Required
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: "#7C5332",
            textAlign: "center",
            marginBottom: 24,
            lineHeight: 20,
          }}
        >
          The Light Meter uses your camera to estimate light levels and recommend
          suitable plants for each location.
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: "#2D6A4F",
            paddingHorizontal: 32,
            paddingVertical: 14,
            borderRadius: 12,
          }}
          onPress={requestPermission}
        >
          <Text
            style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 16 }}
          >
            Grant Permission
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const measureLight = async () => {
    if (!cameraRef.current) return;

    setMeasuring(true);
    try {
      const result = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.5,
      });

      if (result?.base64) {
        const lightReading = await estimateLightLevel(result.base64);
        setReading(lightReading);
      }
    } catch (error) {
      Alert.alert(
        "Measurement Failed",
        "Could not analyze the light level. Please try again."
      );
    } finally {
      setMeasuring(false);
    }
  };

  const getLightLevelColor = (level: string) => {
    switch (level) {
      case "low":
        return "#7C5332";
      case "medium":
        return "#F4A261";
      case "bright":
        return "#52B788";
      case "direct":
        return "#2D6A4F";
      default:
        return "#999";
    }
  };

  const getLightLevelIcon = (level: string) => {
    switch (level) {
      case "low":
        return "\uD83C\uDF11";
      case "medium":
        return "\u26C5";
      case "bright":
        return "\uD83C\uDF24\uFE0F";
      case "direct":
        return "\u2600\uFE0F";
      default:
        return "\uD83D\uDCA1";
    }
  };

  const getLightLevelPlants = (level: string) => {
    switch (level) {
      case "low":
        return [
          "ZZ Plant",
          "Snake Plant",
          "Pothos",
          "Peace Lily",
          "Chinese Evergreen",
          "Cast Iron Plant",
        ];
      case "medium":
        return [
          "Monstera",
          "Philodendron",
          "Spider Plant",
          "Dracaena",
          "Peperomia",
          "Calathea",
        ];
      case "bright":
        return [
          "Fiddle Leaf Fig",
          "Bird of Paradise",
          "Rubber Plant",
          "Orchid",
          "Hoya",
          "Anthurium",
        ];
      case "direct":
        return [
          "Cactus",
          "Succulents",
          "Aloe Vera",
          "Jade Plant",
          "Lavender",
          "Basil",
          "Rosemary",
        ];
      default:
        return [];
    }
  };

  // Show reading results
  if (reading) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: "#D8F3DC" }}
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
      >
        {/* Light Level Card */}
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 20,
            padding: 28,
            alignItems: "center",
            marginBottom: 16,
            elevation: 3,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
          }}
        >
          <Text style={{ fontSize: 56, marginBottom: 12 }}>
            {getLightLevelIcon(reading.level)}
          </Text>
          <Text
            style={{
              fontSize: 28,
              fontWeight: "bold",
              color: getLightLevelColor(reading.level),
              textTransform: "capitalize",
              marginBottom: 4,
            }}
          >
            {reading.level} Light
          </Text>
          <Text
            style={{
              fontSize: 18,
              color: "#7C5332",
              marginBottom: 8,
            }}
          >
            ~{reading.lux.toLocaleString()} lux
          </Text>

          {/* Light level bar */}
          <View
            style={{
              flexDirection: "row",
              width: "100%",
              height: 8,
              borderRadius: 4,
              backgroundColor: "#E8F5EE",
              marginTop: 12,
              overflow: "hidden",
            }}
          >
            {["low", "medium", "bright", "direct"].map((level, index) => (
              <View
                key={level}
                style={{
                  flex: 1,
                  backgroundColor:
                    reading.level === level
                      ? getLightLevelColor(level)
                      : index <=
                        ["low", "medium", "bright", "direct"].indexOf(
                          reading.level
                        )
                      ? getLightLevelColor(reading.level) + "60"
                      : "transparent",
                }}
              />
            ))}
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              width: "100%",
              marginTop: 6,
            }}
          >
            <Text style={{ fontSize: 10, color: "#999" }}>Low</Text>
            <Text style={{ fontSize: 10, color: "#999" }}>Medium</Text>
            <Text style={{ fontSize: 10, color: "#999" }}>Bright</Text>
            <Text style={{ fontSize: 10, color: "#999" }}>Direct</Text>
          </View>
        </View>

        {/* Recommendation */}
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: 18,
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              fontSize: 15,
              fontWeight: "700",
              color: "#2D6A4F",
              marginBottom: 8,
            }}
          >
            Recommendation
          </Text>
          <Text
            style={{ fontSize: 14, color: "#1B4332", lineHeight: 22 }}
          >
            {reading.recommendation}
          </Text>
        </View>

        {/* Suitable Plants */}
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: 18,
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              fontSize: 15,
              fontWeight: "700",
              color: "#2D6A4F",
              marginBottom: 12,
            }}
          >
            Plants for This Light Level
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {getLightLevelPlants(reading.level).map((plant) => (
              <View
                key={plant}
                style={{
                  backgroundColor: "#D8F3DC",
                  borderRadius: 20,
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    color: "#2D6A4F",
                    fontWeight: "600",
                  }}
                >
                  {plant}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Measure Again Button */}
        <TouchableOpacity
          style={{
            backgroundColor: "#2D6A4F",
            borderRadius: 14,
            padding: 16,
            alignItems: "center",
            marginTop: 8,
          }}
          onPress={() => setReading(null)}
        >
          <Text
            style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 16 }}
          >
            Measure Another Spot
          </Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // Camera preview with measure button
  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        facing="back"
      >
        <View
          style={{
            flex: 1,
            justifyContent: "space-between",
          }}
        >
          {/* Top hint */}
          <View
            style={{
              backgroundColor: "rgba(0,0,0,0.4)",
              padding: 16,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 15,
                fontWeight: "600",
                textAlign: "center",
              }}
            >
              Point camera at where you want to place a plant
            </Text>
          </View>

          {/* Center icon */}
          <View style={{ alignItems: "center" }}>
            <View
              style={{
                width: 100,
                height: 100,
                borderRadius: 50,
                backgroundColor: "rgba(255,255,255,0.15)",
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 2,
                borderColor: "rgba(255,255,255,0.3)",
              }}
            >
              <Text style={{ fontSize: 44 }}>{"\u2600\uFE0F"}</Text>
            </View>
          </View>

          {/* Measure Button */}
          <View style={{ alignItems: "center", paddingBottom: 40 }}>
            {measuring ? (
              <View style={{ alignItems: "center", padding: 20 }}>
                <ActivityIndicator size="large" color="#F4A261" />
                <Text
                  style={{
                    color: "#FFFFFF",
                    marginTop: 12,
                    fontSize: 16,
                    fontWeight: "600",
                  }}
                >
                  Analyzing light...
                </Text>
              </View>
            ) : (
              <TouchableOpacity
                style={{
                  backgroundColor: "#F4A261",
                  paddingHorizontal: 40,
                  paddingVertical: 16,
                  borderRadius: 30,
                  elevation: 4,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.3,
                  shadowRadius: 4,
                }}
                onPress={measureLight}
                activeOpacity={0.8}
              >
                <Text
                  style={{
                    color: "#1B4332",
                    fontWeight: "800",
                    fontSize: 17,
                  }}
                >
                  Measure Light
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </CameraView>
    </View>
  );
}
