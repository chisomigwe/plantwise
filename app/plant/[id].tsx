import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { Plant, CareEvent } from "../../src/types";
import {
  getPlants,
  addCareEvent,
  deletePlant,
  updatePlant,
} from "../../src/services/storageService";
import {
  getHealthColor,
  daysSinceDate,
  getCareLevelLabel,
} from "../../src/utils/plantHelpers";

export default function PlantProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [plant, setPlant] = useState<Plant | null>(null);
  const [loading, setLoading] = useState(true);

  const loadPlant = useCallback(async () => {
    try {
      const plants = await getPlants();
      const found = plants.find((p) => p.id === id);
      setPlant(found || null);
    } catch (error) {
      console.error("Failed to load plant:", error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      loadPlant();
    }, [loadPlant])
  );

  const handleCareAction = async (
    type: CareEvent["type"],
    label: string
  ) => {
    if (!plant) return;

    const event: CareEvent = {
      id: Date.now().toString(),
      type,
      date: new Date().toISOString(),
    };

    try {
      await addCareEvent(plant.id, event);
      Alert.alert("Done!", `${label} logged for ${plant.name}.`);
      await loadPlant();
    } catch (error) {
      Alert.alert("Error", `Failed to log ${label.toLowerCase()}.`);
    }
  };

  const handleUpdateHealth = (
    status: Plant["healthStatus"]
  ) => {
    if (!plant) return;

    Alert.alert(
      "Update Health Status",
      `Set ${plant.name}'s health to "${status}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Update",
          onPress: async () => {
            try {
              await updatePlant({ ...plant, healthStatus: status });
              await loadPlant();
            } catch (error) {
              Alert.alert("Error", "Failed to update health status.");
            }
          },
        },
      ]
    );
  };

  const handleDelete = () => {
    if (!plant) return;

    Alert.alert(
      "Delete Plant",
      `Are you sure you want to remove ${plant.name} from your collection? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deletePlant(plant.id);
              router.back();
            } catch (error) {
              Alert.alert("Error", "Failed to delete plant.");
            }
          },
        },
      ]
    );
  };

  if (loading) {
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

  if (!plant) {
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
          style={{ fontSize: 18, color: "#7C5332", textAlign: "center" }}
        >
          Plant not found. It may have been deleted.
        </Text>
      </View>
    );
  }

  const careActions: {
    type: CareEvent["type"];
    label: string;
    icon: string;
    color: string;
  }[] = [
    { type: "water", label: "Water", icon: "\uD83D\uDCA7", color: "#3B82F6" },
    { type: "fertilize", label: "Fertilize", icon: "\uD83E\uDDEA", color: "#F4A261" },
    { type: "prune", label: "Prune", icon: "\u2702\uFE0F", color: "#2D6A4F" },
    { type: "repot", label: "Repot", icon: "\uD83E\uDEBB", color: "#7C5332" },
    { type: "treat", label: "Treat", icon: "\uD83D\uDC8A", color: "#E63946" },
  ];

  const healthStatuses: {
    status: Plant["healthStatus"];
    label: string;
  }[] = [
    { status: "thriving", label: "Thriving" },
    { status: "good", label: "Good" },
    { status: "fair", label: "Fair" },
    { status: "struggling", label: "Struggling" },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#D8F3DC" }}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Plant Photo */}
      <Image
        source={{ uri: plant.photoUri }}
        style={{ width: "100%", height: 280, backgroundColor: "#E8F5EE" }}
        resizeMode="cover"
      />

      <View style={{ padding: 20 }}>
        {/* Name and Health */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 4,
          }}
        >
          <View
            style={{
              width: 14,
              height: 14,
              borderRadius: 7,
              backgroundColor: getHealthColor(plant.healthStatus),
              marginRight: 10,
            }}
          />
          <Text
            style={{
              fontSize: 26,
              fontWeight: "bold",
              color: "#1B4332",
              flex: 1,
            }}
          >
            {plant.nickname || plant.name}
          </Text>
        </View>
        <Text
          style={{
            fontSize: 16,
            fontStyle: "italic",
            color: "#7C5332",
            marginBottom: 4,
          }}
        >
          {plant.species}
        </Text>
        {plant.aiIdentification && (
          <Text style={{ fontSize: 13, color: "#999", marginBottom: 4 }}>
            {plant.aiIdentification.family} |{" "}
            {getCareLevelLabel(plant.aiIdentification.careLevel)}
          </Text>
        )}
        <Text style={{ fontSize: 13, color: "#999" }}>
          Added {new Date(plant.addedAt).toLocaleDateString()}
        </Text>

        {/* Quick Stats */}
        <View
          style={{
            flexDirection: "row",
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: 16,
            marginTop: 16,
            marginBottom: 16,
          }}
        >
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "bold",
                color: "#2D6A4F",
              }}
            >
              {daysSinceDate(plant.lastWatered) === -1
                ? "--"
                : `${daysSinceDate(plant.lastWatered)}d`}
            </Text>
            <Text style={{ fontSize: 11, color: "#7C5332" }}>
              Since Watered
            </Text>
          </View>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "bold",
                color: "#2D6A4F",
              }}
            >
              {daysSinceDate(plant.lastFertilized) === -1
                ? "--"
                : `${daysSinceDate(plant.lastFertilized)}d`}
            </Text>
            <Text style={{ fontSize: 11, color: "#7C5332" }}>
              Since Fed
            </Text>
          </View>
          <View style={{ flex: 1, alignItems: "center" }}>
            <Text
              style={{
                fontSize: 20,
                fontWeight: "bold",
                color: "#2D6A4F",
              }}
            >
              {plant.careHistory.length}
            </Text>
            <Text style={{ fontSize: 11, color: "#7C5332" }}>
              Care Events
            </Text>
          </View>
        </View>

        {/* Quick Care Buttons */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: "700",
            color: "#1B4332",
            marginBottom: 12,
          }}
        >
          Quick Care
        </Text>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 20,
          }}
        >
          {careActions.map((action) => (
            <TouchableOpacity
              key={action.type}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 12,
                paddingHorizontal: 16,
                paddingVertical: 12,
                flexDirection: "row",
                alignItems: "center",
                borderWidth: 1,
                borderColor: "#E8F5EE",
              }}
              onPress={() => handleCareAction(action.type, action.label)}
            >
              <Text style={{ fontSize: 18, marginRight: 6 }}>
                {action.icon}
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: action.color,
                }}
              >
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Health Status Update */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: "700",
            color: "#1B4332",
            marginBottom: 12,
          }}
        >
          Update Health Status
        </Text>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 20,
          }}
        >
          {healthStatuses.map((hs) => (
            <TouchableOpacity
              key={hs.status}
              style={{
                backgroundColor:
                  plant.healthStatus === hs.status
                    ? getHealthColor(hs.status)
                    : "#FFFFFF",
                borderRadius: 20,
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderWidth: 2,
                borderColor: getHealthColor(hs.status),
              }}
              onPress={() => handleUpdateHealth(hs.status)}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "600",
                  color:
                    plant.healthStatus === hs.status
                      ? "#FFFFFF"
                      : getHealthColor(hs.status),
                }}
              >
                {hs.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Ask Plant Doctor Button */}
        <TouchableOpacity
          style={{
            backgroundColor: "#2D6A4F",
            borderRadius: 16,
            padding: 18,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 20,
            elevation: 3,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.15,
            shadowRadius: 4,
          }}
          onPress={() => router.push(`/doctor/${plant.id}`)}
        >
          <Text style={{ fontSize: 22, marginRight: 10 }}>
            {"\uD83E\uDE7A"}
          </Text>
          <View>
            <Text
              style={{
                color: "#FFFFFF",
                fontWeight: "700",
                fontSize: 17,
              }}
            >
              Ask Plant Doctor
            </Text>
            <Text style={{ color: "#B7E4C7", fontSize: 12 }}>
              Get AI-powered care advice for this plant
            </Text>
          </View>
        </TouchableOpacity>

        {/* Care History Timeline */}
        <Text
          style={{
            fontSize: 16,
            fontWeight: "700",
            color: "#1B4332",
            marginBottom: 12,
          }}
        >
          Care History
        </Text>
        {plant.careHistory.length === 0 ? (
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              padding: 24,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 14, color: "#999" }}>
              No care events yet. Use the buttons above to start logging!
            </Text>
          </View>
        ) : (
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            {[...plant.careHistory]
              .reverse()
              .slice(0, 20)
              .map((event, index) => {
                const icons: Record<CareEvent["type"], string> = {
                  water: "\uD83D\uDCA7",
                  fertilize: "\uD83E\uDDEA",
                  prune: "\u2702\uFE0F",
                  repot: "\uD83E\uDEBB",
                  treat: "\uD83D\uDC8A",
                };

                return (
                  <View
                    key={event.id}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      paddingHorizontal: 16,
                      paddingVertical: 12,
                      borderBottomWidth:
                        index < plant.careHistory.length - 1 ? 1 : 0,
                      borderBottomColor: "#E8F5EE",
                    }}
                  >
                    {/* Timeline line and dot */}
                    <View
                      style={{
                        alignItems: "center",
                        marginRight: 14,
                        width: 30,
                      }}
                    >
                      <Text style={{ fontSize: 18 }}>
                        {icons[event.type]}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: "600",
                          color: "#1B4332",
                          textTransform: "capitalize",
                        }}
                      >
                        {event.type === "water"
                          ? "Watered"
                          : event.type === "fertilize"
                          ? "Fertilized"
                          : event.type === "prune"
                          ? "Pruned"
                          : event.type === "repot"
                          ? "Repotted"
                          : "Treated"}
                      </Text>
                      {event.notes && (
                        <Text
                          style={{
                            fontSize: 12,
                            color: "#7C5332",
                            marginTop: 2,
                          }}
                        >
                          {event.notes}
                        </Text>
                      )}
                    </View>
                    <Text style={{ fontSize: 12, color: "#999" }}>
                      {new Date(event.date).toLocaleDateString()}
                    </Text>
                  </View>
                );
              })}
          </View>
        )}

        {/* AI Identification Details */}
        {plant.aiIdentification && (
          <>
            <Text
              style={{
                fontSize: 16,
                fontWeight: "700",
                color: "#1B4332",
                marginTop: 24,
                marginBottom: 12,
              }}
            >
              Care Information
            </Text>
            <View
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 12,
                overflow: "hidden",
              }}
            >
              {[
                { label: "Light", value: plant.aiIdentification.light },
                { label: "Water", value: plant.aiIdentification.water },
                {
                  label: "Humidity",
                  value: plant.aiIdentification.humidity,
                },
                {
                  label: "Temperature",
                  value: plant.aiIdentification.temperature,
                },
                {
                  label: "Toxicity",
                  value: plant.aiIdentification.toxicity,
                },
              ].map((item, index) => (
                <View
                  key={item.label}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                    borderBottomWidth: index < 4 ? 1 : 0,
                    borderBottomColor: "#E8F5EE",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",
                      color: "#2D6A4F",
                      marginBottom: 4,
                    }}
                  >
                    {item.label}
                  </Text>
                  <Text
                    style={{ fontSize: 14, color: "#1B4332", lineHeight: 20 }}
                  >
                    {item.value}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Delete Button */}
        <TouchableOpacity
          style={{
            borderWidth: 2,
            borderColor: "#E63946",
            borderRadius: 14,
            padding: 16,
            alignItems: "center",
            marginTop: 32,
          }}
          onPress={handleDelete}
        >
          <Text
            style={{ color: "#E63946", fontWeight: "700", fontSize: 16 }}
          >
            Remove from Collection
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
