import { useEffect, useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { Plant, ChatMessage } from "../../src/types";
import { getPlants } from "../../src/services/storageService";
import { chatWithDoctor } from "../../src/services/doctorService";

export default function PlantDoctorScreen() {
  const { plantId } = useLocalSearchParams<{ plantId: string }>();
  const [plant, setPlant] = useState<Plant | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadPlant();
  }, [plantId]);

  const loadPlant = async () => {
    try {
      const plants = await getPlants();
      const found = plants.find((p) => p.id === plantId);
      if (found) {
        setPlant(found);
        // Welcome message from the doctor
        const welcomeMsg: ChatMessage = {
          id: "welcome",
          role: "doctor",
          content: `Hello! I'm Dr. Greenleaf, your plant care specialist. I can see you have a ${found.name} (${found.species}) that's currently ${found.healthStatus}.\n\nHow can I help you today? You can ask me about:\n- Watering and feeding schedules\n- Diagnosing yellow leaves, brown tips, or other symptoms\n- Light and placement advice\n- Repotting and propagation\n- Pest identification and treatment`,
          timestamp: new Date().toISOString(),
        };
        setMessages([welcomeMsg]);
      }
    } catch (error) {
      console.error("Failed to load plant:", error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim() || !plant || sending) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: inputText.trim(),
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputText("");
    setSending(true);

    try {
      const response = await chatWithDoctor(
        plant,
        messages,
        userMessage.content
      );

      const doctorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "doctor",
        content: response,
        timestamp: new Date().toISOString(),
      };

      setMessages([...updatedMessages, doctorMessage]);
    } catch (error) {
      Alert.alert(
        "Connection Issue",
        "Could not reach Dr. Greenleaf. Please check your connection and try again."
      );
      // Remove the user message if the API call failed
      setMessages(messages);
      setInputText(userMessage.content);
    } finally {
      setSending(false);
    }
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => {
    const isDoctor = item.role === "doctor";

    return (
      <View
        style={{
          marginHorizontal: 16,
          marginVertical: 4,
          alignItems: isDoctor ? "flex-start" : "flex-end",
        }}
      >
        {isDoctor && (
          <Text
            style={{
              fontSize: 11,
              color: "#2D6A4F",
              fontWeight: "700",
              marginBottom: 4,
              marginLeft: 4,
            }}
          >
            Dr. Greenleaf
          </Text>
        )}
        <View
          style={{
            backgroundColor: isDoctor ? "#2D6A4F" : "#FFFFFF",
            borderRadius: 18,
            borderTopLeftRadius: isDoctor ? 4 : 18,
            borderTopRightRadius: isDoctor ? 18 : 4,
            paddingHorizontal: 16,
            paddingVertical: 12,
            maxWidth: "82%",
            elevation: 1,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.06,
            shadowRadius: 2,
          }}
        >
          <Text
            style={{
              fontSize: 15,
              color: isDoctor ? "#FFFFFF" : "#1B4332",
              lineHeight: 22,
            }}
          >
            {item.content}
          </Text>
        </View>
        <Text
          style={{
            fontSize: 10,
            color: "#999",
            marginTop: 4,
            marginHorizontal: 4,
          }}
        >
          {new Date(item.timestamp).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Text>
      </View>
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
          style={{ fontSize: 16, color: "#7C5332", textAlign: "center" }}
        >
          Plant not found. Go back and try again.
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#D8F3DC" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      {/* Plant Info Header */}
      <View
        style={{
          backgroundColor: "#FFFFFF",
          paddingHorizontal: 16,
          paddingVertical: 12,
          flexDirection: "row",
          alignItems: "center",
          borderBottomWidth: 1,
          borderBottomColor: "#E8F5EE",
        }}
      >
        <Text style={{ fontSize: 28, marginRight: 10 }}>
          {"\uD83E\uDE7A"}
        </Text>
        <View>
          <Text style={{ fontSize: 14, fontWeight: "700", color: "#1B4332" }}>
            Consulting about {plant.name}
          </Text>
          <Text style={{ fontSize: 12, color: "#7C5332" }}>
            {plant.species} | Status: {plant.healthStatus}
          </Text>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingVertical: 12 }}
        onContentSizeChange={() =>
          flatListRef.current?.scrollToEnd({ animated: true })
        }
        onLayout={() =>
          flatListRef.current?.scrollToEnd({ animated: false })
        }
      />

      {/* Typing indicator */}
      {sending && (
        <View
          style={{
            marginHorizontal: 16,
            marginBottom: 8,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <ActivityIndicator size="small" color="#2D6A4F" />
          <Text
            style={{ marginLeft: 8, fontSize: 13, color: "#2D6A4F" }}
          >
            Dr. Greenleaf is thinking...
          </Text>
        </View>
      )}

      {/* Input Area */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-end",
          paddingHorizontal: 12,
          paddingVertical: 10,
          backgroundColor: "#FFFFFF",
          borderTopWidth: 1,
          borderTopColor: "#E8F5EE",
        }}
      >
        <TextInput
          style={{
            flex: 1,
            backgroundColor: "#F0F7F2",
            borderRadius: 22,
            paddingHorizontal: 18,
            paddingVertical: 12,
            fontSize: 15,
            color: "#1B4332",
            maxHeight: 120,
            marginRight: 8,
          }}
          placeholder="Ask Dr. Greenleaf..."
          placeholderTextColor="#A0A0A0"
          value={inputText}
          onChangeText={setInputText}
          multiline
          editable={!sending}
          onSubmitEditing={sendMessage}
          blurOnSubmit={false}
        />
        <TouchableOpacity
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor:
              inputText.trim() && !sending ? "#2D6A4F" : "#B7E4C7",
            justifyContent: "center",
            alignItems: "center",
          }}
          onPress={sendMessage}
          disabled={!inputText.trim() || sending}
        >
          <Text style={{ color: "#FFFFFF", fontSize: 20, fontWeight: "bold" }}>
            {"\u2191"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}
