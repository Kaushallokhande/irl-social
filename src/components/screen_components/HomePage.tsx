import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    FlatList,
    Dimensions,
} from 'react-native';
import { apiCall } from '../../utils/api';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
const { width } = Dimensions.get('window');
import RenderHTML from 'react-native-render-html';
import { setPosts } from '../../redux/slices/contentSlice';
import { useNavigation } from '@react-navigation/native';
import { Routes } from '../../navigators/RouteNames';
import defaultUserImage from "../../assets/default_user.png";

const HomePage = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    const curUser = useSelector((state: RootState) => state?.auth?.user);
    const posts = useSelector((state: RootState) => state?.content?.posts);
    

    useEffect(() => {
        getPosts();
    }, []);

      const getPosts = async () => {
        try {
          const response = await apiCall(`/posts`, "get");
          
        //   Correct this route to fetch only followed user's posts.
        //   const followedResponse = await apiCall(`/follow/followed-posts`, "post", { userId: curUser?._id });
        //   console.log("FOLLOWED RESPONSE = ",followedResponse);
          
          if (response?.statusCode === 200) {
            var tempRes = response?.data;
            for(let i=0;i<tempRes?.length;i++) {
              if(tempRes[i]?.likes?.some((like: { userID: { toString: () => any; }; }) => like?.userID?.toString() === curUser?._id?.toString())) {
                tempRes[i].liked = true;
              }
              if(tempRes[i]?.comments?.some((comment: { userID: { toString: () => any; }; }) => comment?.userID?.toString() === curUser?._id?.toString())) {
                tempRes[i].commented = true;
              }
            }
            
            
            dispatch(setPosts({ posts: tempRes }));
          }
        } catch (err) {
          console.error(err)
        }
      }

    const handleDislikePost = async (userID: any, postID: any) => {
        const updatedPosts = posts.map((post: { _id: any; }) =>
            post._id === postID ? { ...post, liked: false } : post
        );
        dispatch(setPosts({ posts: updatedPosts }));
        try {
            const response = await apiCall('/posts/dislike', "post", { userID, postID });
            
            if (response?.statusCode !== 200) {
                const updatedPosts = posts.map((post: { _id: any; }) =>
                    post._id === postID ? { ...post, liked: true } : post
                );
                dispatch(setPosts({ posts: updatedPosts }));
            }
        } catch (error) {
            const updatedPosts = posts.map((post: { _id: any; }) =>
                post._id === postID ? { ...post, liked: true } : post
            );
            dispatch(setPosts({ posts: updatedPosts }));
            console.error("Dislike Post Error:", error);
        }
    };
    
    const handleLikePost = async (userID: any, postID: any) => {
        const updatedPosts = posts.map((post: { _id: any; }) =>
            post._id === postID ? { ...post, liked: true } : post
        );
        dispatch(setPosts({ posts: updatedPosts }));
        try {
            const response = await apiCall('/posts/like', "post", { userID, postID });
            
            if (response?.statusCode !== 200) {
                const updatedPosts = posts.map((post: { _id: any; }) =>
                    post._id === postID ? { ...post, liked: false } : post
                );
                dispatch(setPosts({ posts: updatedPosts }));
            }
        } catch (error) {
            const updatedPosts = posts.map((post: { _id: any; }) =>
                post._id === postID ? { ...post, liked: false } : post
            );
            dispatch(setPosts({ posts: updatedPosts }));
            console.error("Like Post Error:", error);
        }
    };
    

    const renderProfile = ({ item }) => (
        <View style={styles?.card}>
            {/* Profile Information */}
            <TouchableOpacity 
                onPress={()=>{
                    navigation.navigate(Routes.main.Profile, {userID: item?.userID._id});
                }}
                style={styles?.profileInfo}>
                {  item?.userID?.profileID?.profilePic 
                    ? <Image source={{ uri: item?.userID?.profileID?.profilePic }} style={styles?.profilePic} />
                    : <Image source={defaultUserImage} style={styles?.profilePic} />
                }
                <View style={styles?.profileDetails}>
                    <Text style={styles?.name}>{item?.userID?.username}</Text>
                    <Text style={styles?.role}>{item?.userID?.profileID?.profession} at {item?.userID?.profileID?.company}</Text>
                </View>
            </TouchableOpacity>
                <RenderHTML 
                    baseStyle={{
                        color: "#000",
                        flexWrap: "wrap",
                        overflow: "hidden",
                        fontSize: 13,
                        marginBottom: 10,
                    }}
                    contentWidth={width} 
                    source={{ 
                        html: item?.description?.length>100 
                            ? item?.description?.slice(0, 100) + "..." 
                            : item?.description
                }} />
            
            {/* Cover Photo */}
            <Image source={{ uri: item?.media[0] }} style={styles?.coverPhoto} />
            
            {/* Know More Button */}
            <View style={styles?.bottomButtonsContainer}>
                { item?.liked
                    ? <TouchableOpacity 
                        onPress={()=>handleDislikePost(curUser?._id, item?._id)}
                        style={styles?.focusedBottomButtons}>
                        <Text style={styles?.focusedButtonText}>Like</Text>
                    </TouchableOpacity>
                    : <TouchableOpacity 
                        onPress={()=>handleLikePost(curUser?._id, item?._id)}
                        style={styles?.bottomButtons}>
                        <Text style={styles?.buttonText}>Like</Text>
                    </TouchableOpacity>
                }
                <TouchableOpacity 
                        onPress={()=>{
                            navigation.navigate(Routes.main.Post, {post: item});
                        }} 
                        style={styles?.bottomButtons}>
                        <Text style={styles?.buttonText}>Comment</Text>
                    </TouchableOpacity>
                <TouchableOpacity 
                    onPress={()=>{
                        navigation.navigate(Routes.main.Post, {post: item});
                    }} 
                    style={styles?.bottomButtons}>
                    <Text style={styles?.buttonText}>View</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
    
    if(posts === null) return <Text style={styles.ErrorText}>Loading</Text>;
    else if(posts?.length === 0) return <Text style={styles.ErrorText}>No profiles found</Text>;
    else if( posts && posts?.length !== 0 )
    return (
        <FlatList
            data={posts}
            keyExtractor={(item) => item?._id}
            renderItem={renderProfile}
            contentContainerStyle={styles?.listContainer}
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
        marginBottom: 12,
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
        marginLeft: 10,
    },
    profilePic: {
        width: 45,
        height: 45,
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
        fontSize: 13,
        marginBottom:10,
    },
    interestsContainer: {
        marginBottom: 16,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        width: width * 0.82,
        gap: 8,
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
    bottomButtonsContainer: {
        display: "flex",
        flexDirection: "row",
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    bottomButtons: {
        width: width * 0.25,
        height: 40,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#D81B60',
    },
    focusedBottomButtons: {
        width: width * 0.25,
        height: 40,
        borderRadius: 8,
        backgroundColor: '#D81B60',
        alignItems: 'center',
        justifyContent: 'center',
    },
    focusedButtonText: {
        fontSize: 13,
        fontWeight: 'bold',
        color: "#FFFFFF"
    },
    buttonText: {
        fontSize: 13,
        fontWeight: 'medium',
        color: "#D81B60"
    },
    ErrorText: {
        color: '#888',
        fontSize: 14,
        fontWeight: 'bold',
    },
});

export default HomePage;