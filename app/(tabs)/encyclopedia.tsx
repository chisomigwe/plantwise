import { useState, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { encyclopediaData } from "../../src/data/encyclopedia";
import { searchEncyclopedia, getCareLevelLabel } from "../../src/utils/plantHelpers";
import { EncyclopediaEntry } from "../../src/types";

type CareFilter = "all" | "easy" | "moderate" | "expert";

export default function EncyclopediaScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [careFilter, setCareFilter] = useState<CareFilter>("all");

  const filteredPlants = useMemo(() => {
    let results = searchEncyclopedia(searchQuery);
    if (careFilter !== "all") {
      results = results.filter((entry) => entry.careLevel === careFilter);
    }
    return results;
  }, [searchQuery, careFilter]);

  const careLevelColor = (level: string) => {
    switch (level) {
      case "easy":
        return "#52B788";
      case "moderate":
        return "#F4A261";
      case "expert":
        return "#E63946";
      default:
        return "#999";
    }
  };

  const filterButtons: { label: string; value: CareFilter }[] = [
    { label: "All", value: "all" },
    { label: "Easy", value: "easy" },
    { label: "Moderate", value: "moderate" },
    { label: "Expert", value: "expert" },
  ];

  const renderPlantEntry = ({ item }: { item: EncyclopediaEntry }) => (
    <TouchableOpacity
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 16,
        marginHorizontal: 16,
        marginBottom: 10,
        flexDirection: "row",
        alignItems: "center",
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 3,
      }}
      onPress={() => router.push(`/encyclopedia/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "700",
            color: "#1B4332",
            marginBottom: 2,
          }}
        >
          {item.commonName}
        </Text>
        <Text
          style={{
            fontSize: 13,
            fontStyle: "italic",
            color: "#7C5332",
            marginBottom: 6,
          }}
        >
          {item.scientificName}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View
            style={{
              backgroundColor: careLevelColor(item.careLevel),
              borderRadius: 10,
              paddingHorizontal: 10,
              paddingVertical: 3,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontWeight: "600",
                color: "#FFFFFF",
              }}
            >
              {item.careLevel.charAt(0).toUpperCase() +
                item.careLevel.slice(1)}
            </Text>
          </View>
          <Text
            style={{
              fontSize: 12,
              color: "#999",
              marginLeft: 10,
            }}
          >
            {item.family}
          </Text>
        </View>
      </View>
      <Text style={{ fontSize: 20, color: "#B7E4C7" }}>{"\u203A"}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#D8F3DC" }}>
      {/* Search Bar */}
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}>
        <TextInput
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 12,
            padding: 14,
            fontSize: 15,
            color: "#1B4332",
            borderWidth: 1,
            borderColor: "#B7E4C7",
          }}
          placeholder="Search plants by name, species, or family..."
          placeholderTextColor="#A0A0A0"
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCorrect={false}
        />
      </View>

      {/* Filter Buttons */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingVertical: 8,
          gap: 8,
        }}
      >
        {filterButtons.map((btn) => (
          <TouchableOpacity
            key={btn.value}
            style={{
              paddingHorizontal: 18,
              paddingVertical: 8,
              borderRadius: 20,
              backgroundColor:
                careFilter === btn.value ? "#2D6A4F" : "#FFFFFF",
              borderWidth: 1,
              borderColor:
                careFilter === btn.value ? "#2D6A4F" : "#B7E4C7",
              marginRight: 4,
            }}
            onPress={() => setCareFilter(btn.value)}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: "600",
                color:
                  careFilter === btn.value ? "#FFFFFF" : "#2D6A4F",
              }}
            >
              {btn.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Results Count */}
      <Text
        style={{
          paddingHorizontal: 20,
          paddingVertical: 6,
          fontSize: 13,
          color: "#7C5332",
        }}
      >
        {filteredPlants.length} plant
        {filteredPlants.length !== 1 ? "s" : ""} found
      </Text>

      {/* Plant List */}
      <FlatList
        data={filteredPlants}
        renderItem={renderPlantEntry}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListEmptyComponent={
          <View
            style={{
              alignItems: "center",
              paddingTop: 60,
              paddingHorizontal: 40,
            }}
          >
            <Text style={{ fontSize: 40, marginBottom: 12 }}>
              {"\uD83D\uDD0D"}
            </Text>
            <Text
              style={{
                fontSize: 16,
                color: "#7C5332",
                textAlign: "center",
              }}
            >
              No plants match your search. Try a different name or filter.
            </Text>
          </View>
        }
      />
    </View>
  );
}
