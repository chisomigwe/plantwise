import { useMemo } from "react";
import { View, Text, ScrollView } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { encyclopediaData } from "../../src/data/encyclopedia";
import { getCareLevelLabel } from "../../src/utils/plantHelpers";

export default function EncyclopediaDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const entry = useMemo(
    () => encyclopediaData.find((e) => e.id === id),
    [id]
  );

  if (!entry) {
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
        <Text
          style={{ fontSize: 16, color: "#7C5332", textAlign: "center" }}
        >
          Plant entry not found in the encyclopedia.
        </Text>
      </View>
    );
  }

  const careLevelColor =
    entry.careLevel === "easy"
      ? "#52B788"
      : entry.careLevel === "moderate"
      ? "#F4A261"
      : "#E63946";

  const careInfoSections = [
    { label: "Light", value: entry.light, icon: "\u2600\uFE0F" },
    { label: "Water", value: entry.water, icon: "\uD83D\uDCA7" },
    { label: "Humidity", value: entry.humidity, icon: "\uD83C\uDF2B\uFE0F" },
    { label: "Temperature", value: entry.temperature, icon: "\uD83C\uDF21\uFE0F" },
    { label: "Soil", value: entry.soil, icon: "\uD83E\uDEA8" },
    { label: "Fertilizer", value: entry.fertilizer, icon: "\uD83E\uDDEA" },
    { label: "Toxicity", value: entry.toxicity, icon: "\u26A0\uFE0F" },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#D8F3DC" }}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Header */}
      <View
        style={{
          backgroundColor: "#2D6A4F",
          padding: 24,
          paddingTop: 16,
        }}
      >
        <Text
          style={{
            fontSize: 28,
            fontWeight: "bold",
            color: "#FFFFFF",
            marginBottom: 4,
          }}
        >
          {entry.commonName}
        </Text>
        <Text
          style={{
            fontSize: 16,
            fontStyle: "italic",
            color: "#B7E4C7",
            marginBottom: 8,
          }}
        >
          {entry.scientificName}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <View
            style={{
              backgroundColor: careLevelColor,
              borderRadius: 12,
              paddingHorizontal: 12,
              paddingVertical: 4,
            }}
          >
            <Text
              style={{
                fontSize: 12,
                fontWeight: "700",
                color: "#FFFFFF",
              }}
            >
              {getCareLevelLabel(entry.careLevel)}
            </Text>
          </View>
          <Text style={{ fontSize: 13, color: "#D8F3DC" }}>
            {entry.family}
          </Text>
        </View>
      </View>

      <View style={{ padding: 20 }}>
        {/* Description */}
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
            About
          </Text>
          <Text
            style={{ fontSize: 15, color: "#1B4332", lineHeight: 24 }}
          >
            {entry.description}
          </Text>
        </View>

        {/* Care Information */}
        <Text
          style={{
            fontSize: 18,
            fontWeight: "700",
            color: "#1B4332",
            marginBottom: 12,
          }}
        >
          Care Guide
        </Text>
        {careInfoSections.map((section) => (
          <View
            key={section.label}
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 14,
              padding: 16,
              marginBottom: 8,
              flexDirection: "row",
              alignItems: "flex-start",
            }}
          >
            <Text style={{ fontSize: 22, marginRight: 14 }}>
              {section.icon}
            </Text>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "700",
                  color: "#2D6A4F",
                  marginBottom: 4,
                }}
              >
                {section.label}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: "#1B4332",
                  lineHeight: 22,
                }}
              >
                {section.value}
              </Text>
            </View>
          </View>
        ))}

        {/* Common Problems */}
        <Text
          style={{
            fontSize: 18,
            fontWeight: "700",
            color: "#1B4332",
            marginTop: 16,
            marginBottom: 12,
          }}
        >
          Common Problems
        </Text>
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          {entry.commonProblems.map((problem, index) => (
            <View
              key={index}
              style={{
                flexDirection: "row",
                paddingHorizontal: 16,
                paddingVertical: 14,
                borderBottomWidth:
                  index < entry.commonProblems.length - 1 ? 1 : 0,
                borderBottomColor: "#E8F5EE",
                alignItems: "flex-start",
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  color: "#E63946",
                  marginRight: 10,
                  fontWeight: "bold",
                }}
              >
                {"\u2022"}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: "#1B4332",
                  lineHeight: 20,
                  flex: 1,
                }}
              >
                {problem}
              </Text>
            </View>
          ))}
        </View>

        {/* Tips */}
        <Text
          style={{
            fontSize: 18,
            fontWeight: "700",
            color: "#1B4332",
            marginTop: 16,
            marginBottom: 12,
          }}
        >
          Pro Tips
        </Text>
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          {entry.tips.map((tip, index) => (
            <View
              key={index}
              style={{
                flexDirection: "row",
                paddingHorizontal: 16,
                paddingVertical: 14,
                borderBottomWidth:
                  index < entry.tips.length - 1 ? 1 : 0,
                borderBottomColor: "#E8F5EE",
                alignItems: "flex-start",
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  color: "#2D6A4F",
                  marginRight: 10,
                  fontWeight: "bold",
                }}
              >
                {"\u2713"}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  color: "#1B4332",
                  lineHeight: 20,
                  flex: 1,
                }}
              >
                {tip}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
