import React from 'react'
import AuthStack from './src/navigators/AuthStack';
import { NavigationContainer  } from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import MainStack from './src/navigators/MainStack';
import SplashNewUser from './src/screens/Auth/Splash/SplashNewUser';
import SplashScreen from './src/screens/SplashScreen';
const RootStack = createStackNavigator();


export default function AppNavigation() {
  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
          <RootStack.Screen name="SplashScreen" component={SplashScreen} />
          <RootStack.Screen name="SplashNewUser" component={SplashNewUser} />
          <RootStack.Screen name="Auth" component={AuthStack} />
          <RootStack.Screen name="Main" component={MainStack} />
      </RootStack.Navigator>
    </NavigationContainer>
  )
}
