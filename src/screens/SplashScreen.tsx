import { View, Text } from 'react-native'
import React, { useEffect } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiCall } from '../utils/api';
import { useDispatch } from 'react-redux';
import { setUser } from '../redux/slices/authSlice';
import SpinningLoader from '../components/ui/SpinningLoader';
import { useNavigation } from '@react-navigation/native';

export default function SplashScreen() {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    useEffect(() => {
        redirectionToSplashScreen();
    },[]);
    const redirectionToSplashScreen = async () => {
        try {
            var token = await AsyncStorage.getItem('token');
            if(!token) {
                navigation.replace("SplashNewUser");
                return;
            }
            token = token.slice(1, -1);
            
            const response = await apiCall("/auth/get-user-by-at", "post", {
                accessToken: token,
            });
            if (response.statusCode === 200) {
                dispatch(setUser({ user: response?.data, token: token || "" }));
                console.log('Authenticated! Valid token found in AsyncStorage = ', token);
                console.log('Navigate to Home screen');
                navigation.replace("Main");
            } else {
                await AsyncStorage.removeItem('token');
                await AsyncStorage.removeItem('user');
                console.log('Navigate to SplashNewUser screen');
                navigation.replace("SplashNewUser");
            }
        } catch (error) {
            navigation.replace("SplashNewUser");
        }
        
    }
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: "#fff" }}>
        <SpinningLoader color={"#d81b60"} />
    </View>
  )
}