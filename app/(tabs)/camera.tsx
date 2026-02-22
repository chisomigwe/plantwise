import { useState, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  Image,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { identifyPlant } from "../../src/services/visionService";
import { savePlant } from "../../src/services/storageService";
import { PlantIdentification, Plant } from "../../src/types";
import { getCareLevelLabel } from "../../src/utils/plantHelpers";

export default function CameraScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [base64Data, setBase64Data] = useState<string | null>(null);
  const [identifying, setIdentifying] = useState(false);
  const [identification, setIdentification] =
    useState<PlantIdentification | null>(null);
  const [saving, setSaving] = useState(false);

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
          {"\uD83D\uDCF7"}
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
          Plantwise needs camera access to identify your plants. Your photos are
          processed securely and never stored on external servers.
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

  const takePhoto = async () => {
    if (!cameraRef.current) return;

    try {
      const result = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.7,
      });

      if (result) {
        setPhoto(result.uri);
        setBase64Data(result.base64 || null);
        setIdentification(null);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to take photo. Please try again.");
    }
  };

  const handleIdentify = async () => {
    if (!base64Data) {
      Alert.alert("Error", "No photo data available. Please take a new photo.");
      return;
    }

    setIdentifying(true);
    try {
      const result = await identifyPlant(base64Data);
      setIdentification(result);
    } catch (error) {
      Alert.alert(
        "Identification Failed",
        "Could not identify the plant. Please try again with a clearer photo."
      );
    } finally {
      setIdentifying(false);
    }
  };

  const handleAddToCollection = async () => {
    if (!identification || !photo) return;

    setSaving(true);
    try {
      const newPlant: Plant = {
        id: Date.now().toString(),
        name: identification.commonName,
        species: identification.scientificName,
        photoUri: photo,
        healthStatus: "good",
        aiIdentification: identification,
        careHistory: [],
        notes: "",
        addedAt: new Date().toISOString(),
      };

      await savePlant(newPlant);
      Alert.alert(
        "Plant Added!",
        `${identification.commonName} has been added to your collection.`,
        [
          {
            text: "View Collection",
            onPress: () => {
              resetCamera();
              router.push("/(tabs)/");
            },
          },
          {
            text: "Identify Another",
            onPress: resetCamera,
          },
        ]
      );
    } catch (error) {
      Alert.alert("Error", "Failed to save plant. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const resetCamera = () => {
    setPhoto(null);
    setBase64Data(null);
    setIdentification(null);
  };

  // Show identification results
  if (photo && identification) {
    const confidencePercent = Math.round(identification.confidence * 100);

    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: "#D8F3DC" }}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <Image
          source={{ uri: photo }}
          style={{ width: "100%", height: 250 }}
          resizeMode="cover"
        />

        <View style={{ padding: 20 }}>
          {/* Confidence Badge */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <View
              style={{
                backgroundColor:
                  confidencePercent >= 80
                    ? "#2D6A4F"
                    : confidencePercent >= 50
                    ? "#F4A261"
                    : "#E63946",
                borderRadius: 20,
                paddingHorizontal: 14,
                paddingVertical: 6,
              }}
            >
              <Text style={{ color: "#FFF", fontWeight: "700", fontSize: 13 }}>
                {confidencePercent}% Confidence
              </Text>
            </View>
          </View>

          {/* Plant Name */}
          <Text
            style={{
              fontSize: 26,
              fontWeight: "bold",
              color: "#1B4332",
              marginBottom: 4,
            }}
          >
            {identification.commonName}
          </Text>
          <Text
            style={{
              fontSize: 16,
              fontStyle: "italic",
              color: "#7C5332",
              marginBottom: 4,
            }}
          >
            {identification.scientificName}
          </Text>
          <Text style={{ fontSize: 14, color: "#999", marginBottom: 16 }}>
            {identification.family}
          </Text>

          {/* Care Info Cards */}
          {[
            { label: "Care Level", value: getCareLevelLabel(identification.careLevel), icon: "\uD83C\uDF1F" },
            { label: "Light", value: identification.light, icon: "\u2600\uFE0F" },
            { label: "Water", value: identification.water, icon: "\uD83D\uDCA7" },
            { label: "Humidity", value: identification.humidity, icon: "\uD83C\uDF2B\uFE0F" },
            { label: "Temperature", value: identification.temperature, icon: "\uD83C\uDF21\uFE0F" },
            { label: "Toxicity", value: identification.toxicity, icon: "\u26A0\uFE0F" },
          ].map((item) => (
            <View
              key={item.label}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 12,
                padding: 14,
                marginBottom: 8,
                flexDirection: "row",
                alignItems: "flex-start",
              }}
            >
              <Text style={{ fontSize: 20, marginRight: 12 }}>
                {item.icon}
              </Text>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: "700",
                    color: "#2D6A4F",
                    marginBottom: 2,
                  }}
                >
                  {item.label}
                </Text>
                <Text style={{ fontSize: 14, color: "#1B4332", lineHeight: 20 }}>
                  {item.value}
                </Text>
              </View>
            </View>
          ))}

          {/* Action Buttons */}
          <TouchableOpacity
            style={{
              backgroundColor: "#2D6A4F",
              borderRadius: 14,
              padding: 16,
              alignItems: "center",
              marginTop: 16,
            }}
            onPress={handleAddToCollection}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text
                style={{ color: "#FFFFFF", fontWeight: "700", fontSize: 16 }}
              >
                Add to Collection
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              borderWidth: 2,
              borderColor: "#2D6A4F",
              borderRadius: 14,
              padding: 16,
              alignItems: "center",
              marginTop: 10,
            }}
            onPress={resetCamera}
          >
            <Text
              style={{ color: "#2D6A4F", fontWeight: "700", fontSize: 16 }}
            >
              Take New Photo
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  // Show photo preview with identify button
  if (photo) {
    return (
      <View style={{ flex: 1, backgroundColor: "#000" }}>
        <Image
          source={{ uri: photo }}
          style={{ flex: 1 }}
          resizeMode="contain"
        />
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: 24,
            backgroundColor: "rgba(0,0,0,0.5)",
          }}
        >
          {identifying ? (
            <View style={{ alignItems: "center", padding: 20 }}>
              <ActivityIndicator size="large" color="#2D6A4F" />
              <Text
                style={{
                  color: "#FFFFFF",
                  marginTop: 12,
                  fontSize: 16,
                  fontWeight: "600",
                }}
              >
                Identifying plant...
              </Text>
            </View>
          ) : (
            <View style={{ flexDirection: "row", gap: 12 }}>
              <TouchableOpacity
                style={{
                  flex: 1,
                  borderWidth: 2,
                  borderColor: "#FFFFFF",
                  borderRadius: 14,
                  padding: 16,
                  alignItems: "center",
                }}
                onPress={resetCamera}
              >
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontWeight: "700",
                    fontSize: 16,
                  }}
                >
                  Retake
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: "#2D6A4F",
                  borderRadius: 14,
                  padding: 16,
                  alignItems: "center",
                }}
                onPress={handleIdentify}
              >
                <Text
                  style={{
                    color: "#FFFFFF",
                    fontWeight: "700",
                    fontSize: 16,
                  }}
                >
                  Identify
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  }

  // Camera view
  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        facing="back"
      >
        {/* Camera Overlay */}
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
              }}
            >
              Point camera at a plant to identify it
            </Text>
          </View>

          {/* Center guide frame */}
          <View style={{ alignItems: "center", justifyContent: "center" }}>
            <View
              style={{
                width: 220,
                height: 220,
                borderWidth: 2,
                borderColor: "rgba(255,255,255,0.5)",
                borderRadius: 20,
                borderStyle: "dashed",
              }}
            />
          </View>

          {/* Capture Button */}
          <View
            style={{
              alignItems: "center",
              paddingBottom: 40,
            }}
          >
            <TouchableOpacity
              style={{
                width: 76,
                height: 76,
                borderRadius: 38,
                backgroundColor: "rgba(255,255,255,0.3)",
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 4,
                borderColor: "#FFFFFF",
              }}
              onPress={takePhoto}
              activeOpacity={0.7}
            >
              <View
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  backgroundColor: "#FFFFFF",
                }}
              />
            </TouchableOpacity>
          </View>
        </View>
      </CameraView>
    </View>
  );
}
