// stacks/AuthStack.tsx
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {createStackNavigator} from '@react-navigation/stack';
import Register from '../screens/Auth/Register';
import { Routes } from './RouteNames';
import OtpVerification from '../screens/Auth/Otp';
import AadhaarVerification from '../screens/Auth/Aadhar';
import AadhaarOtpVerification from '../screens/Auth/AadharOtp';
import LoginPage from '../screens/Auth/Login';
import ResetPassword from '../screens/Auth/ResetPassword';

const AuthStackNavigator = createStackNavigator();

const AuthStack = () => {
    return (
        <AuthStackNavigator.Navigator screenOptions={{ headerShown: false }} initialRouteName={Routes.auth.Login}>
            <AuthStackNavigator.Screen name={Routes.auth.Login} component={LoginPage} />
            <AuthStackNavigator.Screen name={Routes.auth.Register} component={Register} />
            <AuthStackNavigator.Screen name={Routes.auth.Otp} component={OtpVerification} />
            <AuthStackNavigator.Screen name={Routes.auth.Aadhaar} component={AadhaarVerification} />
            <AuthStackNavigator.Screen name={Routes.auth.AadhaarOtp} component={AadhaarOtpVerification} />
            <AuthStackNavigator.Screen name={Routes.auth.ResetPassword} component={ResetPassword} />
        </AuthStackNavigator.Navigator>
    );
};

export default AuthStack;



