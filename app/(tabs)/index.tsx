import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  Alert,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Plant, CollectionStats } from "../../src/types";
import { getPlants, getCollectionStats } from "../../src/services/storageService";
import {
  getHealthColor,
  daysSinceDate,
  needsWatering,
  getSeasonalTips,
} from "../../src/utils/plantHelpers";

export default function MyPlantsScreen() {
  const router = useRouter();
  const [plants, setPlants] = useState<Plant[]>([]);
  const [stats, setStats] = useState<CollectionStats | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadPlants = useCallback(async () => {
    try {
      const loadedPlants = await getPlants();
      setPlants(loadedPlants);
      const loadedStats = await getCollectionStats();
      setStats(loadedStats);
    } catch (error) {
      console.error("Failed to load plants:", error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPlants();
    }, [loadPlants])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPlants();
    setRefreshing(false);
  };

  const currentMonth = new Date().getMonth();
  const seasonalTips = getSeasonalTips(currentMonth);
  const randomTip =
    seasonalTips[Math.floor(Math.random() * seasonalTips.length)];

  const renderPlantCard = ({ item }: { item: Plant }) => {
    const daysSinceWatered = daysSinceDate(item.lastWatered);
    const waterNeeded = needsWatering(item);

    return (
      <TouchableOpacity
        style={{
          flex: 1,
          margin: 6,
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          overflow: "hidden",
          elevation: 3,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        }}
        onPress={() => router.push(`/plant/${item.id}`)}
        activeOpacity={0.7}
      >
        <Image
          source={{ uri: item.photoUri }}
          style={{ width: "100%", height: 140, backgroundColor: "#E8F5EE" }}
          resizeMode="cover"
        />
        <View style={{ padding: 10 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 4,
            }}
          >
            <View
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: getHealthColor(item.healthStatus),
                marginRight: 6,
              }}
            />
            <Text
              style={{
                fontSize: 15,
                fontWeight: "700",
                color: "#1B4332",
                flex: 1,
              }}
              numberOfLines={1}
            >
              {item.nickname || item.name}
            </Text>
          </View>
          <Text
            style={{
              fontSize: 12,
              color: "#7C5332",
              marginBottom: 4,
            }}
            numberOfLines={1}
          >
            {item.species}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={{ fontSize: 11, color: waterNeeded ? "#E63946" : "#52B788" }}>
              {daysSinceWatered === -1
                ? "Never watered"
                : daysSinceWatered === 0
                ? "Watered today"
                : `Watered ${daysSinceWatered}d ago`}
            </Text>
            {waterNeeded && (
              <Text style={{ fontSize: 11, marginLeft: 4 }}>
                {"\uD83D\uDCA7"}
              </Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 40,
        paddingTop: 80,
      }}
    >
      <Text style={{ fontSize: 64, marginBottom: 16 }}>
        {"\uD83C\uDF31"}
      </Text>
      <Text
        style={{
          fontSize: 22,
          fontWeight: "bold",
          color: "#2D6A4F",
          marginBottom: 8,
          textAlign: "center",
        }}
      >
        Your Garden Awaits
      </Text>
      <Text
        style={{
          fontSize: 15,
          color: "#7C5332",
          textAlign: "center",
          lineHeight: 22,
        }}
      >
        Use the Camera tab to identify your first plant and add it to your
        collection.
      </Text>
    </View>
  );

  const renderHeader = () => {
    if (!stats || stats.totalPlants === 0) return null;

    return (
      <View style={{ paddingHorizontal: 6, marginBottom: 8 }}>
        {/* Stats Row */}
        <View
          style={{
            flexDirection: "row",
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: 16,
            marginBottom: 12,
            elevation: 2,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.08,
            shadowRadius: 3,
          }}
        >
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text
              style={{ fontSize: 24, fontWeight: "bold", color: "#2D6A4F" }}
            >
              {stats.totalPlants}
            </Text>
            <Text style={{ fontSize: 11, color: "#7C5332" }}>Plants</Text>
          </View>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text
              style={{ fontSize: 24, fontWeight: "bold", color: "#2D6A4F" }}
            >
              {stats.speciesCount}
            </Text>
            <Text style={{ fontSize: 11, color: "#7C5332" }}>Species</Text>
          </View>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text
              style={{ fontSize: 24, fontWeight: "bold", color: "#2D6A4F" }}
            >
              {stats.careEvents7d}
            </Text>
            <Text style={{ fontSize: 11, color: "#7C5332" }}>Care (7d)</Text>
          </View>
        </View>

        {/* Seasonal Tip */}
        <View
          style={{
            backgroundColor: "#F4A261",
            borderRadius: 12,
            padding: 14,
            marginBottom: 8,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: "#5C3D24",
              marginBottom: 4,
            }}
          >
            SEASONAL TIP
          </Text>
          <Text style={{ fontSize: 13, color: "#1B4332", lineHeight: 18 }}>
            {randomTip}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#D8F3DC" }}>
      <FlatList
        data={plants}
        renderItem={renderPlantCard}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={{
          padding: 10,
          paddingBottom: 100,
        }}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#2D6A4F"
            colors={["#2D6A4F"]}
          />
        }
        columnWrapperStyle={{ justifyContent: "space-between" }}
      />

      {/* FAB - Add Plant */}
      <TouchableOpacity
        style={{
          position: "absolute",
          bottom: 24,
          right: 20,
          width: 60,
          height: 60,
          borderRadius: 30,
          backgroundColor: "#2D6A4F",
          justifyContent: "center",
          alignItems: "center",
          elevation: 6,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.3,
          shadowRadius: 6,
        }}
        onPress={() => router.push("/(tabs)/camera")}
        activeOpacity={0.8}
      >
        <Text style={{ fontSize: 28, color: "#FFFFFF" }}>+</Text>
      </TouchableOpacity>
    </View>
  );
}
