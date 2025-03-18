import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { apiCall } from '../../utils/api';
import { RootState } from '../../redux/store';
import { setUser } from '../../redux/slices/authSlice';
import { View } from 'react-native';
import React from 'react';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function UpdateCurrentUserReduxData() {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const curUser = useSelector((state: RootState) => state.auth.user);

    useEffect(() => {
        if(!curUser)
            updateCurrentUserReduxData();
    }, [curUser]);

    const updateCurrentUserReduxData = async () => {
        var token = await AsyncStorage.getItem('token');
        if(!token) {
            navigation.replace("Auth");
            return;
        }
        token = token.slice(1, -1);
        try {
            const response = await apiCall("/auth/get-user-by-at", "post", {
                accessToken: token,
            });
            if (response.statusCode === 200) {
                dispatch(setUser({ user: response?.data, token: token || "" }));
                console.log(response?.data);
                return true;
            } else {
                await AsyncStorage.removeItem('token');
                await AsyncStorage.removeItem('user');
                navigation.replace("Auth");
                return false;
            }
        } catch (error) {
            return false;
        }
    };

    return (
        <View></View>
    );
}