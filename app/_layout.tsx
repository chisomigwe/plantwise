import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "../global.css";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#2D6A4F",
          },
          headerTintColor: "#FFFFFF",
          headerTitleStyle: {
            fontWeight: "bold",
          },
          contentStyle: {
            backgroundColor: "#D8F3DC",
          },
        }}
      >
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="plant/[id]"
          options={{
            title: "Plant Profile",
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="doctor/[plantId]"
          options={{
            title: "Plant Doctor",
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="encyclopedia/[id]"
          options={{
            title: "Plant Details",
            presentation: "card",
          }}
        />
      </Stack>
    </>
  );
}
