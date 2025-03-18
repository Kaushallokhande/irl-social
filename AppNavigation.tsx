import React from 'react'
// import MainStack from './src/navigators/MainStack';
import AuthStack from './src/navigators/AuthStack';
import { NavigationContainer, DefaultTheme  } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {createStackNavigator} from '@react-navigation/stack';
import Register from './src/screens/Auth/Register';
import OtpVerification from './src/screens/Auth/Otp';
import AadhaarVerification from './src/screens/Auth/Aadhar';
import AadhaarOtpVerification from './src/screens/Auth/AadharOtp';
import LoginPage from './src/screens/Auth/Login';
import { Routes } from './src/navigators/RouteNames';
import AppLayout from './src/screens/Main/AppLayout';
import ProfileScreen from './src/screens/Main/Profile';
import ChatPage from './src/screens/Main/ChatPage';
import Splash from './src/screens/Auth/Splash/SplashNewUser';
import ResetPassword from './src/screens/Auth/ResetPassword';
import PostPage from './src/screens/Main/PostPage';
import EditProfile from './src/screens/Main/EditProfile';
import PlansPage from './src/screens/Main/PlansPage';
import EditPlan from './src/screens/Main/EditPlan';
import BookPlan from './src/screens/Main/BookPlan';
import PlansForMe from './src/screens/Main/PlansForMe';
import PlansByMe from './src/screens/Main/PlansByMe';
import NotificationPage from './src/screens/Main/NotificationPage';
import BookingRequestPage from './src/screens/Main/BookingRequestPage';
import ConnectionRequestPage from './src/screens/Main/ConnectionRequestPage';
import AddPost from './src/screens/Main/AddPost';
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
    // <NavigationContainer theme={MyTheme}>
    //     <RootStack.Navigator screenOptions={{ headerShown: false }} initialRouteName='Splash'>
    //         {/* <RootStack.Screen name="Auth" component={AuthStack} /> */}
    //         {/* <RootStack.Screen name="Main" component={MainStack} /> */}
    //         <RootStack.Screen name="Splash" component={Splash} />
    //         <RootStack.Screen name={Routes.auth.Login} component={LoginPage} />
    //         <RootStack.Screen name={Routes.auth.Register} component={Register} />
    //         <RootStack.Screen name={Routes.auth.Otp} component={OtpVerification} />
    //         <RootStack.Screen name={Routes.auth.Aadhaar} component={AadhaarVerification} />
    //         <RootStack.Screen name={Routes.auth.AadhaarOtp} component={AadhaarOtpVerification} />
    //         <RootStack.Screen name={Routes.auth.ResetPassword} component={ResetPassword} />


    //         <RootStack.Screen name={Routes.main.Home} component={AppLayout} />
    //         <RootStack.Screen name={Routes.main.Profile} component={ProfileScreen} />
    //         <RootStack.Screen name={Routes.main.Chat} component={ChatPage} />
    //         <RootStack.Screen name={Routes.main.Post} component={PostPage} />
    //         <RootStack.Screen name={Routes.main.EditProfile} component={EditProfile} />
    //         <RootStack.Screen name={Routes.main.Plans} component={PlansPage} />
    //         <RootStack.Screen name={Routes.main.EditPlan} component={EditPlan} />
    //         <RootStack.Screen name={Routes.main.BookPlan} component={BookPlan} />
    //         <RootStack.Screen name={Routes.main.PlansForMe} component={PlansForMe} />
    //         <RootStack.Screen name={Routes.main.PlansByMe} component={PlansByMe} />
    //         <RootStack.Screen name={Routes.main.Notification} component={NotificationPage} />
    //         <RootStack.Screen name={Routes.main.BookingRequestPage} component={BookingRequestPage} />
    //         <RootStack.Screen name={Routes.main.ConnectionRequestPage} component={ConnectionRequestPage} />
    //         <RootStack.Screen name={Routes.main.AddPost} component={AddPost} />
    //     </RootStack.Navigator>
    //   </NavigationContainer>
  )
}
