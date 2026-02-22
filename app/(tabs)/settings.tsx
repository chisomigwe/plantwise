import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  Alert,
  ScrollView,
  Linking,
} from "react-native";
import { clearAllData } from "../../src/services/storageService";

export default function SettingsScreen() {
  const [waterReminders, setWaterReminders] = useState(true);
  const [careReminders, setCareReminders] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This will permanently delete all your plants, care history, and settings. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Everything",
          style: "destructive",
          onPress: async () => {
            try {
              await clearAllData();
              Alert.alert(
                "Data Cleared",
                "All plant data has been removed."
              );
            } catch (error) {
              Alert.alert("Error", "Failed to clear data. Please try again.");
            }
          },
        },
      ]
    );
  };

  const renderSection = (title: string) => (
    <Text
      style={{
        fontSize: 13,
        fontWeight: "700",
        color: "#7C5332",
        textTransform: "uppercase",
        letterSpacing: 1,
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 8,
      }}
    >
      {title}
    </Text>
  );

  const renderToggle = (
    label: string,
    description: string,
    value: boolean,
    onToggle: (val: boolean) => void
  ) => (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 20,
        paddingVertical: 16,
        flexDirection: "row",
        alignItems: "center",
        borderBottomWidth: 1,
        borderBottomColor: "#E8F5EE",
      }}
    >
      <View style={{ flex: 1, marginRight: 12 }}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            color: "#1B4332",
            marginBottom: 2,
          }}
        >
          {label}
        </Text>
        <Text style={{ fontSize: 13, color: "#999" }}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: "#D0D0D0", true: "#B7E4C7" }}
        thumbColor={value ? "#2D6A4F" : "#F4F4F4"}
      />
    </View>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#D8F3DC" }}
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      {/* Notifications */}
      {renderSection("Notifications")}
      <View style={{ borderRadius: 12, marginHorizontal: 16, overflow: "hidden" }}>
        {renderToggle(
          "Watering Reminders",
          "Get notified when your plants need water",
          waterReminders,
          setWaterReminders
        )}
        {renderToggle(
          "Care Reminders",
          "Reminders for fertilizing, pruning, and repotting",
          careReminders,
          setCareReminders
        )}
        {renderToggle(
          "Weekly Digest",
          "A weekly summary of your plant collection health",
          weeklyDigest,
          setWeeklyDigest
        )}
      </View>

      {/* Data Management */}
      {renderSection("Data Management")}
      <View
        style={{
          borderRadius: 12,
          marginHorizontal: 16,
          overflow: "hidden",
        }}
      >
        <TouchableOpacity
          style={{
            backgroundColor: "#FFFFFF",
            paddingHorizontal: 20,
            paddingVertical: 16,
            borderBottomWidth: 1,
            borderBottomColor: "#E8F5EE",
          }}
          onPress={handleClearData}
        >
          <Text style={{ fontSize: 16, fontWeight: "600", color: "#E63946" }}>
            Clear All Plant Data
          </Text>
          <Text style={{ fontSize: 13, color: "#999", marginTop: 2 }}>
            Delete all plants, care events, and saved data
          </Text>
        </TouchableOpacity>
      </View>

      {/* About */}
      {renderSection("About")}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 12,
          marginHorizontal: 16,
          padding: 20,
        }}
      >
        <Text
          style={{
            fontSize: 24,
            fontWeight: "bold",
            color: "#2D6A4F",
            marginBottom: 4,
          }}
        >
          Plantwise
        </Text>
        <Text style={{ fontSize: 14, color: "#7C5332", marginBottom: 12 }}>
          Version 1.0.0
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: "#1B4332",
            lineHeight: 22,
            marginBottom: 16,
          }}
        >
          Your AI-powered plant care companion. Identify plants with your
          camera, get personalized care advice from the Plant Doctor, track
          your plant collection's health, and measure light levels for
          optimal placement.
        </Text>

        <View
          style={{
            backgroundColor: "#D8F3DC",
            borderRadius: 12,
            padding: 16,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: 13,
              color: "#2D6A4F",
              fontWeight: "600",
              marginBottom: 4,
            }}
          >
            Built by Igwe Studios
          </Text>
          <Text style={{ fontSize: 12, color: "#7C5332" }}>
            Powered by Claude AI
          </Text>
        </View>
      </View>

      {/* Color Palette Display */}
      {renderSection("Color Palette")}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 12,
          marginHorizontal: 16,
          padding: 16,
        }}
      >
        <View style={{ flexDirection: "row", gap: 8 }}>
          {[
            { name: "Green", color: "#2D6A4F" },
            { name: "Sage", color: "#D8F3DC" },
            { name: "Brown", color: "#7C5332" },
            { name: "Yellow", color: "#F4A261" },
          ].map((item) => (
            <View key={item.name} style={{ flex: 1, alignItems: "center" }}>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: item.color,
                  marginBottom: 6,
                  borderWidth: item.name === "Sage" ? 1 : 0,
                  borderColor: "#B7E4C7",
                }}
              />
              <Text style={{ fontSize: 11, color: "#7C5332" }}>
                {item.name}
              </Text>
              <Text style={{ fontSize: 9, color: "#999" }}>
                {item.color}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
