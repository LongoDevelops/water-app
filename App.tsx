import React, { useEffect } from "react";
import { Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { NavigationContainer } from "@react-navigation/native";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { PaperProvider } from "react-native-paper";
import Toast from "react-native-toast-message";
import FlashMessage from "react-native-flash-message";

import { store, persistor } from "./src/store";
import AppNavigator from "./src/navigation/AppNavigator";
import { theme } from "./src/styles/theme";
import { initializeApp } from "./src/services/AppService";
import { requestPermissions } from "./src/utils/permissions";

const App: React.FC = () => {
  useEffect(() => {
    const initialize = async () => {
      try {
        await requestPermissions();
        await initializeApp();
      } catch (error) {
        console.error("App initialization error:", error);
      }
    };

    initialize();
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <PaperProvider theme={theme}>
          <NavigationContainer>
            <StatusBar style="light" />
            <AppNavigator />
            <Toast />
            <FlashMessage position="top" />
          </NavigationContainer>
        </PaperProvider>
      </PersistGate>
    </Provider>
  );
};

export default App;
