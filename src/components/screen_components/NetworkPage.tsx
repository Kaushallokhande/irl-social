import React, { useCallback, useEffect, useState } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    Dimensions,
    RefreshControl 
} from 'react-native';
import { apiCall } from '../../utils/api';
const { width } = Dimensions.get('window');
import { useDispatch, useSelector } from "react-redux";
import { setProfiles } from '../../redux/slices/contentSlice';
import { RootState } from '../../redux/store';
import { Routes } from '../../navigators/RouteNames';
import { useNavigation } from '@react-navigation/native';
import defaultUserImage from "../../assets/default_user.png";
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const NetworkPage = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    const profiles = useSelector((state: RootState) => state?.content?.profiles);
    const profilesFilter = useSelector((state: RootState) => state?.filter?.profilesFilter);
    const [refreshing, setRefreshing] = useState(false);
    
    useEffect(() => {
        fetchFilteredProfiles();
    }, []);
    
    const fetchFilteredProfiles = async () => {
        try {
            const response = await apiCall("/profile/filter", "post", profilesFilter);
            dispatch(setProfiles({ profiles: response?.data?.profiles }));
        } catch (err) {
          console.error("No profiles found");
        }
    };
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await fetchFilteredProfiles();
        setRefreshing(false);
    }, []);

    const renderProfile = ({ item }) => (
        <View style={styles?.card}>
            {/* Cover Photo */}
            { item?.profilePic && item?.profilePic!="" 
                ? <Image source={{ uri: item?.profilePic }} style={styles?.coverPhoto} />
                : <Image source={defaultUserImage} style={styles?.coverPhoto} />
            }
            {/* Profile Information */}
            <View style={styles?.profileInfo}>
                { item?.profilePic 
                    ? <Image source={{ uri: item?.profilePic }} style={styles?.profilePic} />
                    : <Image source={defaultUserImage} style={styles?.profilePic} />
                }
                
                <View style={styles?.profileDetails}>
                    <Text style={styles?.name}>{item?.username}, {item?.age}</Text>
                    <Text style={styles?.role}>{item?.profession} at {item?.company}</Text>
                    <Text style={styles?.description}>
                        {item?.bio?.length>60 ? item?.bio?.slice(0,60)+"..." : item?.bio}
                    </Text>
                </View>

                {/* Interests */}
            </View>
            { item?.interests && <View style={styles?.interestsContainer}>
                <View style={styles?.interestsList}>
                    <Text style={styles?.interestsLabel}>Interests:</Text>
                    {item?.interests?.map((interest, index) => (
                        <View key={index} style={styles?.interest}>
                            <Text style={styles?.interestText}>{interest}</Text>
                        </View>
                    ))}
                </View>
            </View>}

            {/* Know More Button */}
            <TouchableOpacity 
            // TODO : Implement going to the profile
                onPress={()=>{
                    navigation.navigate(Routes.main.Profile, {userID: item?.userID});
                }}
                style={styles?.knowMoreButton}>
                <Text style={styles?.knowMoreText}>Know More</Text>
                <MaterialCommunityIcons name="menu-right" size={28} color="#D81B60" />
            </TouchableOpacity>
        </View>
    );
    if(profiles === null) return <Text style={styles.ErrorText}>Loading</Text>;
    else if(profiles?.length === 0) return <Text style={styles.ErrorText}>No profiles found</Text>;
    else if( profiles && profiles?.length !== 0 )
    return (
        <FlatList
            data={profiles}
            keyExtractor={(item) => item?._id}
            renderItem={renderProfile}
            contentContainerStyle={styles?.listContainer}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
        />
    );
};

const styles = StyleSheet.create({
    listContainer: {
        padding: 16,
    },
    card: {
        width: width * 0.9,
        backgroundColor: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 20,
        alignSelf: 'center',
        justifyContent: 'center',
        shadowColor: '#999',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 7,
        padding: 16,
    },
    coverPhoto: {
        width: width * 0.82,
        height: width * 0.82,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ccc',
    },
    profileInfo: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 12,
        // borderWidth: 1,
        // borderColor: '#ccc',
        width: width * 0.82,
    },
    profileDetails: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 0,
        // borderWidth: 1,
        // borderColor: '#ccc',
        width: width * 0.66,
    },
    profilePic: {
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 1,
        borderColor: '#ccc',
    },
    name: {
        fontSize: 18,
        fontWeight: '500',
        textAlign: 'center',
        color: "#000"
    },
    role: {
        fontSize: 12,
        color: '#666',
        marginBottom: 4,
    },
    description: {
        fontSize: 12,
        color: '#000',
    },
    interestsContainer: {
        marginBottom: 16,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        width: width * 0.82,
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: '#ddd',
        paddingTop: 8,
        marginTop: 8,
    },
    interestsLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    interestsList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
    },
    interest: {
        backgroundColor: '#f0f0f0',
        borderRadius: 8,
        paddingVertical: 4,
        paddingHorizontal: 12,
        margin: 4,
    },
    interestText: {
        fontSize: 12,
        color: '#555',
    },
    knowMoreButton: {
        paddingVertical: 5,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#D81B60',
        width: "100%",
        paddingLeft: 12,
        alignSelf: 'flex-end',
        flexDirection: "row",
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10
    },
    knowMoreText: {
        color: '#D81B60',
        fontSize: 14,
    },
    ErrorText: {
        color: '#888',
        fontSize: 14,
        fontWeight: 'bold',
    },
});

export default NetworkPage;
