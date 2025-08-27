import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { UserProvider } from "../src/contexts/UserContext";

export default function RootLayout() {
  return (
    <UserProvider>
      <StatusBar style="auto" hidden={false} />
      <Slot />
    </UserProvider>
  );
}
