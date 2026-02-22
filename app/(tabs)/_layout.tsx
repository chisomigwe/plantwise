import { Tabs } from "expo-router";
import { Text, View } from "react-native";

function TabIcon({
  icon,
  focused,
}: {
  icon: string;
  focused: boolean;
}) {
  return (
    <View
      style={{
        alignItems: "center",
        justifyContent: "center",
        paddingTop: 4,
      }}
    >
      <Text style={{ fontSize: 24, opacity: focused ? 1 : 0.5 }}>
        {icon}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#2D6A4F",
        tabBarInactiveTintColor: "#7C5332",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#D8F3DC",
          borderTopWidth: 1,
          height: 88,
          paddingBottom: 28,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
        headerStyle: {
          backgroundColor: "#2D6A4F",
        },
        headerTintColor: "#FFFFFF",
        headerTitleStyle: {
          fontWeight: "bold",
          fontSize: 18,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "My Plants",
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={"\uD83C\uDF3F"} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="encyclopedia"
        options={{
          title: "Encyclopedia",
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={"\uD83D\uDCD6"} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="camera"
        options={{
          title: "Identify",
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={"\uD83D\uDCF7"} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="light"
        options={{
          title: "Light Meter",
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={"\u2600\uFE0F"} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ focused }) => (
            <TabIcon icon={"\u2699\uFE0F"} focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
