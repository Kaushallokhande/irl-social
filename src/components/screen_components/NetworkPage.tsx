

import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { apiCall } from '../../utils/api';
const { width } = Dimensions.get('window');
import { useDispatch, useSelector } from 'react-redux';
import { useFocusEffect } from '@react-navigation/native';
import { setProfiles} from '../../redux/slices/contentSlice';
import { followUser,setProfile } from '../../redux/slices/ProfileSlice';
import { RootState } from '../../redux/store';
import { Routes } from '../../navigators/RouteNames';
import { useNavigation } from '@react-navigation/native';
import defaultUserImage from '../../assets/default_user.png';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FollowButton from '../ui/FollowButton';
import { showToast } from '../../utils/error';
import { setUser } from '../../redux/slices/authSlice';

const NetworkPage = () => {
  useEffect(() => {
    fetchFilteredProfiles();
  }, []);
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const profiles = useSelector((state: RootState) => state?.content?.profiles);
  const profilesFilter = useSelector(
    (state: RootState) => state?.filter?.profilesFilter,
  );
  const [refreshing, setRefreshing] = useState(false);
  const curUser = useSelector((state: RootState) => state?.auth?.user);
  const curProfile = useSelector((state: RootState) => state?.profile?.data);
  const interestColors = ['#FF728C', '#FFD000', '#7542C9', '#1C9E5E'];
 
  const fetchFilteredProfiles = async () => {
    try {
      const response = await apiCall('/profile/filter', 'post', profilesFilter);
      console.log(response?.data?.profiles);
      console.log(curUser?.profileID?._id);
      const filteredResponse = response?.data?.profiles?.filter(
        (profile) => profile?._id !== curUser?.profileID?._id,
      );
      dispatch(setProfiles({ profiles: filteredResponse }));
      dispatch(setProfile({
        name: curUser.fullName,
        username: curUser.handle,
        following: curUser.profileID.following,
        followers: curUser.profileID.followers,
      }));
    } catch (err) {
      console.error('No profiles found');
    }
  };
  useFocusEffect(
    useCallback(() => {
      console.log('Screen is focused');
      fetchFilteredProfiles(); 
      return () => {
        console.log('Screen is unfocused');
      };
    }, [])
  );
  const handleFollowUser = async (id) => {
      try {
        const response = await apiCall('/follow/', 'post', {
          follower_id: curUser?._id,
          following_id: id,
        });
        
        if (response?.statusCode !== 201) {
          showToast('Error while following user');
          return;
        }
        dispatch(setProfile({
          name: curUser.fullName,
          username: curUser.handle,
          following: [...curUser.profileID.following, id],
          followers: curUser.profileID.followers,
        }));
        dispatch(setUser({
          ...curUser,
          profileID: {
            ...curUser.profileID,
            following: [...curUser.profileID.following, id],
          },
        }));
      } catch (error) {
        showToast('Error while following user');
      }
    };
    const handleUnFollowUser = async (id) => {
      try {
        const response = await apiCall('/follow/unfollow', 'post', {
          follower_id: curUser?._id,
          following_id: id,
        });
        if (response?.statusCode !== 200) {
          showToast('Error while unfollowing user');
          return;
        }
        const tempFollowings = curProfile?.following?.filter((item) => item != id);
        dispatch(setProfile({
          name: curUser.fullName,
          username: curUser.handle,
          following: tempFollowings,
          followers: curUser.profileID.followers,
        }));
        dispatch(setUser({
          ...curUser,
          profileID: {
            ...curUser.profileID,
            following: tempFollowings,
          },
        }));
      } catch (error) {
        showToast('Error while unfollowing user');
      }
    };
  

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    
    await fetchFilteredProfiles();
    setRefreshing(false);
  }, []);
  const renderProfile = ({ item }) => (
  
    <View style={styles?.card}>
      {item?.profilePic && item?.profilePic != '' ? (
        <Image source={{ uri: item?.profilePic }} style={styles?.coverPhoto} />
      ) : (
        <Image source={defaultUserImage} style={styles?.coverPhoto} />
      )}

      <View style={styles?.profileInfo}>
        <View style={styles?.profilePicContainer}>
          {item?.profilePic ? (
            <Image
              source={{ uri: item?.profilePic }}
              style={styles?.profilePic}
            />
          ) : (
            <Image source={defaultUserImage} style={styles?.profilePic} />
          )}
        </View>
        <View style={styles?.profileDetails}>
          <View style={styles?.profileDetailsContainer}>
            <Text style={styles?.name}>{item?.username}</Text>
            <MaterialCommunityIcons
              name="check-decagram"
              size={20}
              color="#1C9E5E"
            />
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <TouchableOpacity style={styles?.followButton} onPress={
                item?.followers?.includes(curUser?.profileID?._id)
                ? () => handleUnFollowUser(item?._id)
                : () => handleFollowUser(item?._id)
              }>
                <Text style={styles?.followButtonText}>{item?.followers?.includes(curUser?.profileID?._id)  ? "Following" : "Follow"}</Text>
              </TouchableOpacity>
              {/* <FollowButton targetUserId={item?._id}/> */}
            </View>
          </View>
          <Text style={styles?.role}>
            {item?.profession} at {item?.company}
          </Text>
          <Text style={styles?.description}>
            {item?.bio?.length > 55
              ? item?.bio?.slice(0, 55) + '...'
              : item?.bio}
          </Text>
        </View>

        {/* Interests */}
      </View>
      {item?.interests && (
        <View style={styles?.interestsContainer}>
          <Text style={styles?.interestsLabel}>Can you help me with:</Text>
          <View style={styles?.interestsList}>

            {item?.interests?.map((interest, index) => (
              <View
                key={index}
                style={
                  (styles?.interest,
                  {
                    backgroundColor:
                      interestColors[index % interestColors.length],
                    marginRight: 8,
                    marginBottom: 8,
                    borderRadius: 4,
                    paddingVertical: 3,
                    paddingHorizontal: 6,
                    height: 28,
                    borderTopWidth: 1,
                    borderLeftWidth: 1,
                    borderRightWidth: 3,
                    borderBottomWidth: 3,
                  })
                }>
                <Text style={styles?.interestText}>{interest}</Text>
              </View>
            ))}
          </View>
        </View>
      )}
      <View
        style={{
          borderTopWidth: 1,
          borderLeftWidth: 1,
          borderRightWidth: 2,
          borderBottomWidth: 2,
          borderRadius: 8,
        }}>
        <TouchableOpacity
          // TODO : Implement going to the profile
          onPress={() => {
            navigation.navigate(Routes.main.Profile, { userID: item?.userID });
          }}
          style={styles?.knowMoreButton}>
          <Text style={styles?.knowMoreText}>Know More</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
  // console.log("p",profiles.followers);
  if (profiles === null) return <Text style={styles.ErrorText}>Loading</Text>;

  else if (profiles?.length === 0)
    return <Text style={styles.ErrorText}>No profiles found</Text>;
  else if (profiles && profiles?.length !== 0)
    return (
      <FlatList
        data={profiles}
        keyExtractor={item => item?._id}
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
    width: width * 0.95,
    backgroundColor: '#fff',
    borderRadius: 20,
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
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 3,
    borderBottomWidth: 3,
  },
  coverPhoto: {
    width: width * 0.95,
    height: width * 0.7,
    // borderTopStartRadius: 15,

    marginLeft: -16,
    marginTop: -16,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  profileInfo: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
    // borderWidth: 1,
    // borderColor: '#ccc',
    width: width * 0.88,
  },

  profileDetails: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 0,
    // borderWidth: 1,
    // borderColor: '#ccc',
    width: width * 0.88,
  },
  profileDetailsContainer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: width * 0.73,
  },
  followButton: {
    backgroundColor: '#1C9E5E',
    padding: 1,
    marginRight: 15,
    borderRadius: 5,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 3,
    borderBottomWidth: 3,
  },
  followButtonText: {
    color: '#fff',
    fontSize: 14,
    paddingVertical: 2,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  profilePicContainer: {
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderRadius: 8,
    marginTop: 6
  },
  profilePic: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
    color: '#000',
  },
  role: {
    fontSize: 11,
    color: '#666',
    marginBottom: 4,
  },
  description: {
    fontSize: 11,
    color: '#000',
  },
  interestsContainer: {
    marginBottom: 16,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    width: width * 0.86,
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
    // backgroundColor: '#f0f0f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',

    // flexDirection: 'row',
    // flexWrap: 'wrap',

  },
  interestText: {
    fontSize: 12,
    color: '#000',
  },
  knowMoreButton: {
    paddingVertical: 5,
    // borderRadius: 8,
    // borderWidth: 1,
    borderColor: '#D81B60',
    width: '100%',
    paddingLeft: 12,
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  knowMoreText: {
    color: '#000',
    fontSize: 14,
  },
  ErrorText: {
    color: '#888',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default NetworkPage;