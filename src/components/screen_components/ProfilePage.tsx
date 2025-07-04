import {
  Linking,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  ScrollView,
  Modal,
  TextInput,
  RefreshControl,
} from 'react-native';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '../../utils/error';
import { apiCall } from '../../utils/api';
import { Routes } from '../../navigators/RouteNames';
import Share from 'react-native-share';
import UpdateCurrentUserReduxData from '../utils/UpdateCurrentUserReduxData';
import defaultUserImage from '../../assets/default_user.png';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setUser } from '../../redux/slices/authSlice';
const { width } = Dimensions.get('window');

export default function ProfilePage({ userData, profileData, navigation }) {
  const dispatch = useDispatch();
  const curUser = useSelector((state: RootState) => state?.auth?.user);
  const isSelfProfile = curUser?._id == userData?._id;
  const [posts, setPosts] = useState(null);
  const [isFollowed, setIsFollowed] = useState<any>(null);
  const [connectedStatus, setConnectedStatus] = useState<any>(null);
  const [userConnections, setUserConections] = useState<any>(null);
  const [userFollowers, setUserFollowers] = useState<any>(null);
  const [userFollowings, setUserFollowings] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [reportText, setReportText] = useState('');
  const [isReportModalVisible, setisReportModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const interestColors = ['#FF728C', '#FFD000', '#7542C9', '#1C9E5E'];
  

  useFocusEffect(
    useCallback(() => {
      if (!profileData) return;
      fetchPosts();
    }, []),
  );
  useEffect(() => {
    if (userData && curUser) {
      handleIsFollowingUser();
      handleFollowingDetails();
      checkIsConnectedUser();
    }
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await apiCall('/posts/user/' + userData?._id, 'get');
      if (response?.statusCode == 200) {
        setPosts(response?.data);
      } else {
        setPosts([]);
      }
    } catch (error) {
      console.error('error', error);
    }
  };
  const handleFollowUser = async () => {
    setIsFollowed(true);
    const tempFollowers = userFollowers;
    try {
      const response = await apiCall('/follow/', 'post', {
        follower_id: curUser?._id,
        following_id: profileData?._id,
      });
      console.log("response =-=-=- ", response);
      
      if (response?.statusCode !== 201) {
        setIsFollowed(false);
        setUserFollowers([...tempFollowers, response.follow]);
        showToast('Error while following user');
        return;
      }
      setIsFollowed(true);
    } catch (error) {
      setIsFollowed(false);
      showToast('Error while following user');
    }
  };
  const handleUnFollowUser = async () => {
    setIsFollowed(false);
    const tempFollowers = userFollowers;
    try {
      const response = await apiCall('/follow/unfollow', 'post', {
        follower_id: curUser?._id,
        following_id: profileData?._id,
      });
      if (response?.statusCode !== 200) {
        setIsFollowed(true);
        // remove the object in this array whose id is equal to following_id
        setUserFollowers(tempFollowers.filter((item) => item != response.id));
        showToast('Error while unfollowing user');
        return;
      }
      setIsFollowed(false);
    } catch (error) {
      setIsFollowed(true);
      showToast('Error while unfollowing user');
    }
  };
  const handleIsFollowingUser = async () => {
    if (isSelfProfile) return;

    try {
      const response = await apiCall('/follow/is-following', 'post', {
        follower_id: curUser?._id,
        following_id: profileData?._id,
      });

      if (
        response?.statusCode === 200 &&
        response?.data?.follower_id == curUser?._id
      ) {
        setIsFollowed(true);
        return;
      }
      setIsFollowed(false);
    } catch (error) {
      setIsFollowed(false);
    }
  };
  const handleFollowingDetails = async () => {
    await getFollowersDetails();
    await getFollowingsDetails();
    await getConnectionsDetails();
  };
  const getConnectionsDetails = async () => {
    try {
      const response = await apiCall(`/connect/list/${curUser?._id}`, 'get');
      if (response?.statusCode === 200) {
        setUserConections(response?.data);
        return;
      }
      setUserConections(0);
    } catch (error) {
      setUserConections(0);
    }
  };
  const getFollowersDetails = async () => {
    try {
      const response = await apiCall('/follow/followers', 'post', {
        userId: userData?._id,
      });
      if (response?.statusCode === 200) {
        
        setUserFollowers(response?.data);
        return;
      }
      setUserFollowers(0);
    } catch (error) {
      setUserFollowers(0);
    }
  };
  const getFollowingsDetails = async () => {
    try {
      const response = await apiCall('/follow/following', 'post', {
        userId: userData?._id,
      });
      
      if (response?.statusCode === 200) {
        setUserFollowings(response?.message);
        return;
      }
      setUserFollowings(0);
    } catch (error) {
      setUserFollowings(0);
    }
  };
  const checkIsConnectedUser = async () => {
    if (isSelfProfile) return;
    try {
      const response = await apiCall('/connect/check-is-connected', 'post', {
        userId: curUser?._id,
        partnerId: userData?._id,
      });
      if (response?.statusCode === 200) {
        setConnectedStatus('connected');
      } else if (response?.statusCode === 201) {
        setConnectedStatus('pending');
      } else {
        setConnectedStatus('not-connected');
      }
    } catch (error) {
      console.error(error);
      setConnectedStatus('not-connected');
    }
  };
  const handleConnectUser = async () => {
    if (isSelfProfile) return;
    try {
      const response = await apiCall('/connect/send', 'post', {
        requesterId: curUser?._id,
        receiverId: userData?._id,
      });
      if (response?.statusCode === 201) {
        showToast('Connection request sent successfully!');
        setConnectedStatus('pending');
      } else if (response?.statusCode === 200) {
        showToast('You are already connected!');
        setConnectedStatus('connected');
      }
    } catch (error) {
      console.error(error);
    }
  };
  const shareProfile = async () => {
    const options = {
      title: 'Share Profile',
      message: `Hey, check out this profile of ${isSelfProfile ? 'mine' : userData?.username
        } on IRL Social: https://www.app.irlsocial.in/${userData?.handle
        } \n \nIf you found this Social Networking app useful, join : https://www.app.irlsocial.in!`,
    };

    try {
      await Share.open(options);
    } catch (error) {
      console.error('Error sharing profile:', error);
    }
  };
  const handleReportPost = async () => {
    if (loading) return;
    if (!reportText || reportText == '')
      return showToast('Please enter your issue !');
    setLoading(true);
    try {
      const response = await apiCall(`/report`, 'post', {
        userID: curUser?._id,
        reportType: 'User Report',
        email: curUser?.email,
        description: reportText,
        reportedUser: userData?._id,
      });
      if (response.statusCode === 201) {
        setReportText('');
        setisReportModalVisible(false);
        showToast('User reported successfully!');
      } else {
        showToast(response.message);
      }
    } catch (error) {
      console.error(error);
      showToast('Failed to submit report');
    }
    setLoading(false);
  };
  const updateCurrentUserReduxData = async () => {
    var token = await AsyncStorage.getItem('token');
    if (!token) {
      navigation.replace('Auth');
      return;
    }
    token = token.slice(1, -1);
    try {
      const response = await apiCall('/auth/get-user-by-at', 'post', {
        accessToken: token,
      });
      if (response.statusCode === 200) {
        dispatch(setUser({ user: response?.data, token: token || '' }));
        return true;
      } else {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
        navigation.replace('Auth');
        return false;
      }
    } catch (error) {
      return false;
    }
  };
  const openWebsite = async () => {
    try {
      var url = profileData?.website?.trim();
      if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }
      await Linking.openURL(url);
    } catch (error) {
      showToast('Cannot open this URL');
    }
  };
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await updateCurrentUserReduxData();
    await fetchPosts();
    await handleIsFollowingUser();
    await getConnectionsDetails();
    await getFollowersDetails();
    await getFollowingsDetails();
    await checkIsConnectedUser();
    setRefreshing(false);
  }, []);

  if (!userData || !profileData)
    return (
      <View>
        <Text style={styles.ErrorText}>Loading...</Text>
      </View>
    );
  else
    return (
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        style={styles.container}>
        <UpdateCurrentUserReduxData />

        {/* TOP LEFT REPORT PROFILE BUTTON */}
        {/* {!isSelfProfile && (
          <View
            style={{
              position: 'absolute',
              top: 10,
              left: 10,
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              zIndex: 10,
            }}>
            <TouchableOpacity
              onPress={async () => {
                if (!loading) setisReportModalVisible(true);
              }}>
              <View style={styles.addIcon}>
                <MaterialCommunityIcons
                  name="alert"
                  size={25}
                  color="#d81b60"
                />
              </View>
            </TouchableOpacity>
          </View>
        )} */}

        {/* TOP RIGHT BUTTONS */}
        {/* {isSelfProfile && ( */}
        <View
          style={{
            top: 5,
            right: 2,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginHorizontal: 10,
            marginVertical: 5,
          }}>

          <View
            style={{
              top: 0,
              left: 5,
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              marginBottom: 10,
            }}>
            {/* <TouchableOpacity style={{padding: 4}} onPress={() => navigation.goBack()}>
              <MaterialCommunityIcons name="arrow-left" size={27} color="#000" />
            </TouchableOpacity> */}
            <Text style={{ color: 'black', fontSize: 20 }}>{userData.handle}</Text>
          </View>
          <View
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'flex-end',
              zIndex: 10,
              marginBottom: 15,
            }}>
            {isSelfProfile ? <TouchableOpacity
              onPress={async () => {
                navigation.navigate(Routes.main.AddPost);
              }}>
              <View style={styles.addIcon}>
                <MaterialCommunityIcons name="plus" size={25} color="#000" />
              </View>
            </TouchableOpacity> : <TouchableOpacity
              onPress={async () => {
                if (!loading) setisReportModalVisible(true);
              }}>
              <View style={styles.addIcon}>
                <MaterialCommunityIcons
                  name="alert"
                  size={25}
                  color="#d81b60"
                />
              </View>
            </TouchableOpacity>}
            {isSelfProfile && <TouchableOpacity
              onPress={async () => {
                navigation.navigate(Routes.main.Settings);
              }}>
              <View style={{ padding: 5, marginHorizontal: 5 }}>
                <MaterialCommunityIcons name="menu" size={35} color="#000" />
              </View>
            </TouchableOpacity>}
          </View>
        </View>
        {/* )} */}

        {/* COVER IMAGE SECTION */}
        <View>
          <Image
            source={{ uri: profileData?.coverPic }}
            style={styles.coverImage}
          />
        </View>

        {/* PROFILE INFORMATION */}
        <View style={styles.profileContainer}>
          {profileData?.profilePic ? (
            <Image
              source={{ uri: profileData?.profilePic }}
              style={styles.profileImage}
            />
          ) : (
            <Image source={defaultUserImage} style={styles?.profileImage} />
          )}
          <View style={styles.infoContainer}>
            <View>
              <Text style={{ fontSize: 17, fontWeight: '600', color: '#000' }}>
                {userData?.username}
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '500', color: '#666' }}>
                {profileData?.profession} at {profileData?.company}
              </Text>
            </View>

            <Text style={{ fontSize: 12, fontWeight: '400', color: '#000' }}>
              {profileData?.bio?.length > 100
                ? profileData?.bio?.slice(0, 100) + '...'
                : profileData?.bio}
            </Text>
          </View>
        </View>

        {/* CONNECTIONS & PORTFOLIO */}
        <View style={styles.connectionContainer}>
          <Text
            onPress={
                userConnections != null && userFollowers != null && userFollowings != null
                ? () =>
                  navigation.navigate(Routes.main.ProfileFFCDetails, {
                    connections: userConnections,
                    followers: userFollowers,
                    followings: userFollowings,
                    currTab: 'Connections',
                  })
                : () => {}
              }
            style={styles.connectionText}>
            {userConnections != null ? userConnections?.length : ' - '}{' '}
            Connections
          </Text>
          {profileData?.website && profileData?.website != '' && (
            <TouchableOpacity
              onPress={openWebsite}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Text style={styles.connectionText}>Portfolio</Text>
              <MaterialCommunityIcons
                name="open-in-new"
                size={18}
                color="#d81b60"
              />
            </TouchableOpacity>
          )}
        </View>

        {/* EXTRA INFO */}
        {
          <View style={styles.extraInfoContainer}>
            <View style={styles.extraInfoInnerContainer}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: '#000' }}>
                {posts != null ? posts?.length : '-'}
              </Text>
              <Text style={{ fontSize: 13, fontWeight: '400', color: '#000' }}>
                Posts
              </Text>
            </View>
            <TouchableOpacity
              onPress={
                userConnections != null && userFollowers != null && userFollowings != null
                ? () =>
                  navigation.navigate(Routes.main.ProfileFFCDetails, {
                    connections: userConnections,
                    followers: userFollowers,
                    followings: userFollowings,
                    currTab: 'Followings',
                  })
                : () => {}
              }
              style={styles.extraInfoInnerContainer}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: '#000' }}>
                {userFollowings != null ? userFollowings?.length : ' - '}
              </Text>
              <Text style={{ fontSize: 13, fontWeight: '400', color: '#000' }}>
                Following
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={
                userConnections != null && userFollowers != null && userFollowings != null
                ? () =>
                  navigation.navigate(Routes.main.ProfileFFCDetails, {
                    connections: userConnections,
                    followers: userFollowers,
                    followings: userFollowings,
                    currTab: 'Followers',
                  })
                : () => {}
              }
              style={styles.extraInfoInnerContainer}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: '#000' }}>
                {userFollowers != null ? userFollowers?.length : ' - '}
              </Text>
              <Text style={{ fontSize: 13, fontWeight: '400', color: '#000' }}>
                Followers
              </Text>
            </TouchableOpacity>
          </View>
        }

        {/* INTERESTS */}
        {profileData?.interests && profileData?.interests?.length > 0 && (
          <View style={styles.interestOuterContainer}>
            {profileData?.interests?.map((interest, index) => (
              <View
                key={index}
                style={[
                  styles.interestInnerContainer,
                  {
                    backgroundColor:
                      index % interestColors.length === 0
                        ? interestColors[0]
                        : interestColors[index % interestColors.length],
                    marginRight: 0,
                    marginBottom: 0,
                    borderRadius: 5,
                    paddingVertical: 3,
                    paddingHorizontal: 6,
                    minWidth: 0,
                    // height: 10,
                    alignItems: 'center',
                    justifyContent: 'center',
                  },
                ]}>
                <Text style={{ fontSize: 12, fontWeight: '400', color: '#000' }}>
                  {interest || interest?.label}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* NON-SELF PROFILE EXTRA ACTIONS BUTTONS */}
        {/* {!isSelfProfile && isFollowed != null && (
          <View style={styles.extraActionsButtonContainer}>
            <TouchableOpacity
              onPress={() => {
                isFollowed ? handleUnFollowUser() : handleFollowUser();
              }}
              style={
                isFollowed
                  ? styles.extraActionsContainerFollowed
                  : styles.extraActionsContainer
              }>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '400',
                  color: isFollowed ? '#FFF' : '#000',
                }}>
                {isFollowed ? 'Following' : 'Follow'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate(Routes.main.Plans, {userID: userData?._id});
              }}
              style={styles.extraActionsContainer}>
              <Text style={{fontSize: 13, fontWeight: '400', color: '#000'}}>
                View Plans
              </Text>
            </TouchableOpacity>
            {/* SHARE */}
        {/* <TouchableOpacity
              onPress={() => {
                shareProfile();
              }}
              style={styles.extraActionsContainer}>
              <Text style={{fontSize: 13, fontWeight: '400', color: '#000'}}>
                Share
              </Text>
            </TouchableOpacity>
            
          </View> */}

        {!isSelfProfile && (
          <View>
            <View style={styles.extraActionsButtonContainer}>
              {/* Follow */}
              <TouchableOpacity
                onPress={() => {
                  !isFollowed ? handleFollowUser() : handleUnFollowUser();
                }}
                style={[styles.extraActionsContainer]}>
                <Text style={{ fontSize: 13, fontWeight: '400', color: '#000' }}>
                  {isFollowed ? 'Following' : 'Follow'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  if (connectedStatus == 'not-connected') handleConnectUser();
                }}
                style={
                  connectedStatus == 'not-connected'
                    ? styles.extraActionsContainer
                    : styles.extraActionsContainer
                }>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '400',
                    color: '#000',
                  }}>
                  {connectedStatus == 'not-connected' ? 'Connect' : 'Pending'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.extraActionsButtonContainer}>
            {/* EDIT PROFILES */}
            <TouchableOpacity
              onPress={() => {
                navigation.navigate(Routes.main.Plans, {userID: userData?._id, username: profileData?.username});
              }}
              style={styles.extraActionsContainer}>
              <Text style={{fontSize: 13, fontWeight: '400', color: '#000'}}>
                View Plans
              </Text>
            </TouchableOpacity>
  
            <TouchableOpacity
              onPress={() => {
               shareProfile();
              }}
              style={styles.extraActionsContainer}>
              <Text style={{fontSize: 13, fontWeight: '400', color: '#000'}}>
                Share
              </Text>
            </TouchableOpacity>
            
          </View>
          </View>
        )}

        {/* {!isSelfProfile && connectedStatus != null && (
          <View style={styles.extraActionsButtonContainer}> */}
        {/* Connect */}
        {/* {connectedStatus != 'connected' && (
              <TouchableOpacity
                onPress={() => {
                  if (connectedStatus == 'not-connected') handleConnectUser();
                }}
                style={
                  connectedStatus == 'not-connected'
                    ? styles.extraActionsContainerFollowed
                    : styles.extraActionsContainer
                }>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '400',
                    color: connectedStatus == 'not-connected' ? '#FFF' : '#000',
                  }}>
                  {connectedStatus == 'not-connected' ? 'Connect' : 'Pending'}
                </Text>
              </TouchableOpacity>
            )} */}

        {/* Message */}
        {/* {connectedStatus == 'connected' && (
              <TouchableOpacity
                onPress={() => {
                  showToast('Feature coming soon');
                }}
                style={styles.extraActionsContainer}>
                <Text style={{fontSize: 13, fontWeight: '400', color: '#000'}}>
                  Message
                </Text>
              </TouchableOpacity>
            )} */}


        {/* </View>
        )} */}

        {/* SELF PROFILE EXTRA ACTIONS BUTTONS */}
        {isSelfProfile && (
          <View style={styles.extraActionsButtonContainer}>
            {/* EDIT PROFILES */}
            <TouchableOpacity
              onPress={() => {
                navigation.navigate(Routes.main.EditProfile);
              }}
              style={styles.extraActionsContainer}>
              <Text style={{ fontSize: 13, fontWeight: '400', color: '#000' }}>
                Edit Profile
              </Text>
            </TouchableOpacity>
            {/* EDIT PLANS BUTTON */}
            <TouchableOpacity
              onPress={() => {
                navigation.navigate(Routes.main.Plans, {userID: userData?._id});
              }}
              style={styles.extraActionsContainer}>
              <Text style={{ fontSize: 13, fontWeight: '400', color: '#000' }}>
                Edit Plans
              </Text>
            </TouchableOpacity>
            {/* SHARE */}
            {/* <TouchableOpacity
              onPress={() => {
                shareProfile();
              }}
              style={styles.extraActionsContainer}>
              <Text style={{fontSize: 13, fontWeight: '400', color: '#000'}}>
                Share
              </Text>
            </TouchableOpacity> */}
          </View>
        )}

        {isSelfProfile && (
          <View style={styles.extraActionsButtonContainer}>
            {/* Plans By Me */}
            {/* <TouchableOpacity
              onPress={() => {
                navigation.navigate(Routes.main.PlansByMe);
              }}
              style={styles.extraActionsContainer}>
              <Text style={{fontSize: 13, fontWeight: '400', color: '#000'}}>
                Plans By Me
              </Text>
            </TouchableOpacity>
            {/* Plans For Me */}
            {/* <TouchableOpacity
              onPress={() => {
                navigation.navigate(Routes.main.PlansForMe);
              }}
              style={styles.extraActionsContainer}>
              <Text style={{fontSize: 13, fontWeight: '400', color: '#000'}}>
                Plans For Me
              </Text>
            </TouchableOpacity>  */}

            {/* Log Out */}
            {/* <LogoutButton navigation={navigation} /> */}
          </View>
        )}

        {isSelfProfile && (
          <View style={{ marginTop: 1, width: width * .95, marginHorizontal: 'auto' }}>
            {/* Share */}
            <TouchableOpacity
              onPress={() => {
                shareProfile();
              }}
              style={[styles.extraActionsContainer, { width: '100%' }]}>
              <Text style={{ fontSize: 13, fontWeight: '400', color: '#000' }}>
                Share
              </Text>
            </TouchableOpacity>
          </View>
        )}
        {isSelfProfile && (
          <View style={styles.extraActionsButtonContainer}>
            {/* Share */}
            {/* <TouchableOpacity
      onPress={() => {
        navigation.navigate(Routes.main.WalletPage)
      }}
      style={[styles.extraActionsContainer, { width: '100%' }]}>
      <Text style={{fontSize: 13, fontWeight: '400', color: '#000'}}>
        Create Wallet
      </Text>
    </TouchableOpacity> */}
          </View>
        )}

        {/* POSTS */}
        <View style={styles.postsContainer}>
          {posts && posts.length > 0 && (
            <View style={{ flexDirection: 'row', gap: 2 }}>
              {/* First large image */}
              <TouchableOpacity
                style={styles.firstPostImage}
                onPress={() =>
                  navigation.navigate(Routes.main.Post, { post: posts[0] })
                }>
                <Image
                  source={{ uri: posts[0]?.media[0] }}
                  height={width * 0.325 * 2 + 2}
                  width={width * 0.66}
                  style={{ resizeMode: 'cover' }}
                />
                <LinearGradient
                  colors={['#000', 'rgba(0,0,0,0.6)', '#00000000']}
                  start={{ x: 0.5, y: 1 }}
                  end={{ x: 0.5, y: 0 }}
                  style={[styles.postTextContainer, { width: width * 0.66 }]}>
                  {/* ... gradient content ... */}
                  <LinearGradient
                    colors={['#000', 'rgba(0,0,0,0.6)', '#00000000']} // White to Transparent
                    start={{ x: 0.5, y: 1 }}
                    end={{ x: 0.5, y: 0 }}
                    style={styles.postTextContainer}>
                    <MaterialCommunityIcons
                      name="cards-heart-outline"
                      size={18}
                      color="#FFF"
                    />
                    <Text style={styles.postText}>{posts?.likes?.length}</Text>
                    {/* <MaterialCommunityIcons
                      name="comment-outline"
                      size={18}
                      color="#FFF"
                    />
                    <Text style={styles.postText}>
                      {posts?.comments?.length}
                    </Text> */}
                  </LinearGradient>
                </LinearGradient>
              </TouchableOpacity>

              {/* Second column with two images */}
              <View style={styles.secondColumnContainer}>
                {posts.slice(1, 3).map((post, index) => (
                  <TouchableOpacity
                    key={index + 1}
                    style={styles.postImage}
                    onPress={() =>
                      navigation.navigate(Routes.main.Post, { post })
                    }>
                    <Image
                      source={{ uri: post?.media[0] }}
                      height={width * 0.325}
                      width={width * 0.325}
                      style={{ resizeMode: 'cover' }}
                    />
                    <LinearGradient
                      colors={['#000', 'rgba(0,0,0,0.6)', '#00000000']} // White to Transparent
                      start={{ x: 0.5, y: 1 }}
                      end={{ x: 0.5, y: 0 }}
                      style={styles.postTextContainer}>
                      <MaterialCommunityIcons
                        name="cards-heart-outline"
                        size={18}
                        color="#FFF"
                      />
                      <Text style={styles.postText}>{post?.likes?.length}</Text>
                      {/* <MaterialCommunityIcons
                        name="comment-outline"
                        size={18}
                        color="#FFF"
                      />
                      <Text style={styles.postText}>
                        {post?.comments?.length}
                      </Text> */}
                    </LinearGradient>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
          {posts &&
            posts.slice(3).map((post, index) => (
              <TouchableOpacity
                key={index + 3}
                style={styles.postImage}
                onPress={() => navigation.navigate(Routes.main.Post, { post })}>
                <Image
                  source={{ uri: post?.media[0] }}
                  height={width * 0.325}
                  width={width * 0.325}
                  style={{ resizeMode: 'cover' }}
                />
                <LinearGradient
                  colors={['#000', 'rgba(0,0,0,0.6)', '#00000000']} // White to Transparent
                  start={{ x: 0.5, y: 1 }}
                  end={{ x: 0.5, y: 0 }}
                  style={styles.postTextContainer}>
                  <MaterialCommunityIcons
                    name="cards-heart-outline"
                    size={18}
                    color="#FFF"
                  />
                  <Text style={styles.postText}>{post?.likes?.length}</Text>
                  {/* <MaterialCommunityIcons
                    name="comment-outline"
                    size={18}
                    color="#FFF"
                  />
                  <Text style={styles.postText}>{post?.comments?.length}</Text> */}
                </LinearGradient>
              </TouchableOpacity>
            ))}

          {(!profileData?.posts ||
            (profileData?.posts && profileData?.posts?.length == 0)) && (
              <View
                style={{
                  height: 100,
                  width: '100%',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                <Text style={styles.ErrorText}>No Posts</Text>
              </View>
            )}
          {profileData?.posts &&
            profileData?.posts?.length > 0 &&
            (!posts || posts?.length == 0) && (
              <View
                style={{
                  height: 100,
                  width: '100%',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                <Text style={styles.ErrorText}>Loading Posts</Text>
              </View>
            )}
        </View>

        {/* REPORT MODAL */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={isReportModalVisible}
          onRequestClose={() => setisReportModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalText}>Report {userData?.username}</Text>

              <TextInput
                style={styles?.reportInput}
                placeholder="Explain your issue..."
                placeholderTextColor={'#888'}
                maxLength={500}
                value={reportText}
                onChangeText={e => setReportText(e)}
                multiline={true}
                numberOfLines={4}
              />
              {/* Modal Button */}

              <View
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  width: '100%',
                  gap: 20,
                }}>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setisReportModalVisible(false)}>
                  <Text style={styles.closeButtonText}>Close</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={
                    loading ? styles.disabledReportButton : styles.reportButton
                  }
                  onPress={handleReportPost}>
                  <Text style={styles.reportButtonText}>
                    {loading ? 'Reporting...' : 'Report'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    );
}

const styles = StyleSheet.create({
  container: {
    width: width,
    backgroundColor: '#fff',
    overflow: 'scroll',
  },
  header: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
  },
  addIcon: {
    //  backgroundColor: '#f1f1f1',
    borderRadius: 5,
    padding: 3,
    marginHorizontal: 10,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 3,
    borderBottomWidth: 3,
  },
  coverImage: {
    width: width,
    height: 170,
    resizeMode: 'cover',
    borderBottomRightRadius: 20,
    borderBottomLeftRadius: 20,
    backgroundColor: '#f9d2e0',
  },
  secondColumnContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    borderRadius: 10,
  },
  profileImage: {
    width: 110,
    height: 110,
    resizeMode: 'cover',
    borderRadius: 15,
  },
  profileContainer: {
    display: 'flex',
    height: 110,
    width: width * 0.95,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 'auto',
    borderRadius: 15,
    marginTop: -30,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    elevation: 10,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  infoContainer: {
    display: 'flex',
    width: '70%',
    height: 100,
    flexDirection: 'column',
    alignItems: 'flex-start',
    // justifyContent: 'space-between',
    gap: 2,
    marginHorizontal: 10,
    paddingVertical: 5,
    paddingRight: 5
  },
  interestOuterContainer: {
    width: width * 0.95,
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 'auto',
    marginTop: 10,
    gap: 8,
  },
  interestInnerContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 1,
    paddingVertical: 1,
    borderTopWidth: 1,
    borderRightWidth: 3,
    borderLeftWidth: 1,
    borderBottomWidth: 3,
  },
  extraInfoContainer: {
    width: width * 0.95,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginHorizontal: 'auto',
    marginTop: 10,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#000',
    padding: 7,
    borderRadius: 5,
  },
  extraInfoInnerContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  extraActionsButtonContainer: {
    width: width * 0.95,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 'auto',
    marginTop: 10,
    gap: 8,
  },
  extraActionsContainer: {
    width: '49%',
    display: 'flex',
    color: '#000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#FCF7F1',
    padding: 7,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#000',
    elevation: 8,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  extraActionsRedContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'red',
    padding: 10,
    borderRadius: 10,
  },
  shareButtonContainer: {
    width: '100%',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#f1f1f1',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    marginTop: 5,
  },
  extraActionsContainerFollowed: {
    flex: 1,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#D81B60',
    padding: 10,
    borderRadius: 10,
  },

  postImage: {
    height: width * 0.95 * .33 - 4,
    width: width * 0.95 * .33 - 4,
    overflow: 'hidden',
    borderRadius: 10,
    margin: 3, // Add margin to create gap
    borderColor: 'black',
    borderWidth: 2,
  },
  postsContainer: {
    width: width * 0.96,
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    marginVertical: 10,
    marginHorizontal: 'auto',
  },
  firstPostImage: {
    height: ((width * 0.95) * .33) * 2 - 4,
    width: ((width * 0.95) * .33) * 2 - 4,
    overflow: 'hidden',
    borderRadius: 10,
    borderColor: 'black',
    borderWidth: 2,
    margin: 3,
  },

  ErrorText: {
    color: '#888',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    width: '90%',
    alignItems: 'center',
  },
  modalText: {
    fontSize: 18,
    marginBottom: 10,
    color: '#000',
  },
  closeButton: {
    flex: 1,
    marginTop: 10,
    backgroundColor: '#888',
    padding: 10,
    borderRadius: 10,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  reportButton: {
    flex: 1,
    marginTop: 10,
    backgroundColor: '#D81B60',
    padding: 10,
    borderRadius: 10,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledReportButton: {
    flex: 1,
    marginTop: 10,
    backgroundColor: '#f4a4c1',
    padding: 10,
    borderRadius: 10,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  reportButtonText: {
    color: '#fff',
    fontSize: 16,
  },
  reportInput: {
    width: '100%',
    maxHeight: 105,
    backgroundColor: '#FFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#888',
    paddingVertical: 10,
    paddingHorizontal: 10,
    paddingLeft: 20,
    fontSize: 16,
    color: '#000',
    textAlignVertical: 'top',
  },
  postTextContainer: {
    position: 'absolute',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: 5,
    paddingTop: 15,
    width: width * 0.325,
    bottom: 0,
    left: 0,
  },
  postText: {
    fontSize: 12,
    color: '#FFF',
    fontWeight: '600',
    marginRight: 12,
    marginLeft: 5,
  },
  connectionContainer: {
    width: width * 0.95,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    marginHorizontal: 'auto',
  },
  connectionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#000',
  },
});
