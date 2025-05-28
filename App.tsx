import React from 'react';
import { Provider } from "react-redux";
import { store } from "./src/redux/store";
import AppNavigation from './AppNavigation';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SocketProvider } from './src/sockets/SocketContext';
import Toast from 'react-native-toast-message';

const App = () => {

  return (
    <Provider store={store}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SocketProvider>
          <AppNavigation />
          <Toast />
        </SocketProvider>
      </GestureHandlerRootView>
    </Provider>
  );
};




export default App;
