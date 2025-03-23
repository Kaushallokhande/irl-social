// screens/ProfileScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import ProfilePage from '../../components/screen_components/ProfilePage';
import { apiCall } from '../../utils/api';

const ProfileScreen = ({navigation}) => {
    const route = useRoute();
    const curUser = useSelector((state: RootState) => state?.auth?.user);
    const userID = route?.params?.userID || curUser?._id;
    const [profileData, setProfileData] = useState(null);
    const [userData, setUserData] = useState(null);
    console.log(userData);
    

    useEffect(() => {    
        console.log("here", userID);
        
        if(!userID || !curUser) 
            return;
        if(userID == curUser._id) {
            setUserData(curUser);
            setProfileData(curUser?.profileID);
        } else {
            fetchUserAndProfileData();
        }
    }, [userID]);


    const fetchUserAndProfileData = async () => {
        try {
            const response = await apiCall("/auth/get_user", "post", { userId: userID });
            const data = await response?.data;
            console.log("response", response);
            
            setUserData(data);
            setProfileData(data?.profileID);
        } catch (error) {
            console.error('Error fetching user data:', error);
        }
    };

    if(!profileData || !userData) 
        return <View style={styles.container}><Text style={styles.ErrorText}>Loading</Text></View>;
    else
    return (
        <View style={styles.container}>
            <ProfilePage userData={userData} profileData={profileData} navigation={navigation} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    ErrorText: {
        color: '#888',
        fontSize: 14,
        fontWeight: 'bold',
    },
});

export default ProfileScreen;
