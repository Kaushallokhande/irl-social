
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions, ScrollView, TextInput, Modal, RefreshControl, ImageBackground } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import { useFocusEffect, useRoute } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import RenderHTML from 'react-native-render-html';
import { apiCall } from '../../utils/api';
import { useDispatch, useSelector } from 'react-redux';
import { setPosts } from '../../redux/slices/contentSlice';
import { RootState } from '../../redux/store';
import { showToast } from '../../utils/error';
import { Routes } from '../../navigators/RouteNames';
const { width } = Dimensions.get('window');
import Share from "react-native-share";
import defaultUserImage from "../../assets/default_user.png";
import PostCarousel from '../../components/ui/PostCarousel';
import SpinningLoader from '../../components/ui/SpinningLoader';

export default function PostPage({ navigation }) {
  const dispatch = useDispatch();
  const route = useRoute();
  const post = route?.params?.post || null;
 
  const [currPost, setCurrPost] = useState(null);
  const posts = useSelector((state: RootState) => state?.content?.posts);
  const curUser = useSelector((state: RootState) => state?.auth?.user);
  const [numOfLikes, setNumOfLikes] = useState(0);
  const [isMyPost, setIsMyPost] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reportText, setReportText] = useState('');
  const [isReportModalVisible, setisReportModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      handleFetchPost();
    }, []),
  );
  
  useEffect(() => {
    if (post) {
      setIsMyPost(post?.userID?._id?.toString() === curUser?._id?.toString());
      setNumOfLikes(post?.likes?.length || 0);
    }
  }, [post]);
  
  const handleFetchPost = async () => {
    try {
      if (post?._id) {
        const response = await apiCall(`/posts/${post?._id}`, "get");
        if (response?.statusCode === 200) {
          let tempPost = response?.data;
          if (tempPost?.likes?.some(like => like?.userID?._id?.toString() === curUser?._id?.toString())) {
            tempPost.liked = true;
          } else {
            tempPost.liked = false;
          }
          setCurrPost(tempPost);
        }
      }
    } catch (error) {
      console.error("Error fetching post:", error);
    }
  };  
  
  const handleDislikePost = async (userID: any, postID: any) => {
    setCurrPost(prevPost => ({
      ...prevPost,
      liked: false
    }));
    const updatedPosts = posts.map((post: { _id: any; }) =>
      currPost._id === postID ? { ...post, liked: false } : post
    );
    dispatch(setPosts({ posts: updatedPosts }));
    const tempLikes = numOfLikes;
    setNumOfLikes(tempLikes - 1);

    try {
      const response = await apiCall('/posts/dislike', "post", { userID, postID });

      if (response?.statusCode !== 200) {
        setCurrPost(prevPost => ({
          ...prevPost,
          liked: true
        }));
        const updatedPosts = posts.map((post: { _id: any; }) =>
          post._id === postID ? { ...post, liked: true } : post
        );
        dispatch(setPosts({ posts: updatedPosts }));
        setNumOfLikes(tempLikes);
        showToast("Cannot dislike the post");
      }
    } catch (error) {
      setCurrPost(prevPost => ({
        ...prevPost,
        liked: true
      }));
      const updatedPosts = posts.map((post: { _id: any; }) =>
        post._id === postID ? { ...post, liked: true } : post
      );
      dispatch(setPosts({ posts: updatedPosts }));
      setNumOfLikes(tempLikes);
      console.error("Dislike Post Error:", error);
      showToast("Error while disliking post");
    }
  };
  
  const handleLikePost = async (userID: any, postID: any) => {
    setCurrPost(prevPost => ({
      ...prevPost,
      liked: true
    }));
    const updatedPosts = posts.map((post: { _id: any; }) =>
      post._id === postID ? { ...post, liked: true } : post
    );
    dispatch(setPosts({ posts: updatedPosts }));
    const tempLikes = numOfLikes;
    setNumOfLikes(tempLikes + 1);
    try {
      const response = await apiCall('/posts/like', "post", { userID, postID });

      if (response?.statusCode !== 200) {
        setCurrPost(prevPost => ({
          ...prevPost,
          liked: false
        }));
        const updatedPosts = posts.map((post: { _id: any; }) =>
          post._id === postID ? { ...post, liked: false } : post
        );
        dispatch(setPosts({ posts: updatedPosts }));
        setNumOfLikes(tempLikes);
        showToast("Cannot like the post");
      }
    } catch (error) {
      setCurrPost(prevPost => ({
        ...prevPost,
        liked: false
      }));
      const updatedPosts = posts.map((post: { _id: any; }) =>
        post._id === postID ? { ...post, liked: false } : post
      );
      dispatch(setPosts({ posts: updatedPosts }));
      setNumOfLikes(tempLikes);
      console.error("Like Post Error:", error);
      showToast("Error while liking post");
    }
  };
  
  const sharePost = async () => {
    const options = {
      title: "Share Profile",
      message: `Hey, check out this post on IRL Social: https://www.app.irlsocial.in/post/${currPost?._id} \n \nIf you found this Social Networking app useful, join at : https://www.app.irlsocial.in!`,
    };

    try {
      await Share.open(options);
    } catch (error) {
      console.log("Error sharing profile:", error);
    }
  }
  
  const handleDeletePost = async () => {
    try {
      const response = await apiCall(`/posts/${currPost?._id}`, "delete");
      if (response.statusCode === 200) {
        const updatedPosts = posts.filter(p => p._id !== currPost?._id);
        dispatch(setPosts({ posts: updatedPosts }));
        showToast("Post deleted successfully");
        navigation.goBack();
      } else {
        showToast("Something went wrong");
      }
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  }
  
  const handleReportPost = async () => {
    if (loading) return;
    if (!reportText || reportText == "") return showToast("Please enter your issue !");
    setLoading(true);
    try {
      const response = await apiCall(`/report`, "post", {
        userID: curUser?._id,
        postID: currPost?._id,
        reason: reportText
      });
      if (response.statusCode === 200) {
        showToast("Report submitted successfully");
        setisReportModalVisible(false);
        setReportText("");
      } else {
        showToast("Something went wrong");
      }
    } catch (error) {
      console.error("Error reporting post:", error);
      showToast("Error reporting post");
    } finally {
      setLoading(false);
    }
  }
  
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await handleFetchPost();
    setRefreshing(false);
  }, []);  
  if (currPost == null)
    return <View><Text style={styles.ErrorText}>Loading...</Text></View>
  else
    return (
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="arrow-left" size={30} color="#333" />
          </TouchableOpacity>
          <View style={{ flexDirection: "row", gap: 14 }}>
            {isMyPost && <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate(Routes.main.EditPost, { postData: currPost })}>
              <MaterialCommunityIcons name="pencil" size={22} color="#D81B60" />
            </TouchableOpacity>}
            {isMyPost && <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={handleDeletePost}>
              <MaterialCommunityIcons name="trash-can" size={22} color="#FFF" />
            </TouchableOpacity>}
          </View>

          {isMyPost == false && <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => {
              if (!loading)
                setisReportModalVisible(true);
            }}>
            {loading
              ? <SpinningLoader />
              : <MaterialCommunityIcons name="alert" size={20} color="#FFF" />
            }
          </TouchableOpacity>}
        </View>
        
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          style={styles.scrollView}>
          
          <View style={styles.card}>
            <View style={styles.topNav}>
              <View>
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate(Routes.main.Profile, {
                      userID: currPost?.userID._id,
                    });
                  }}
                  style={styles.profileInfo}>
                  {currPost?.userID?.profileID?.profilePic ? (
                    <Image
                      source={{ uri: currPost?.userID?.profileID?.profilePic }}
                      style={styles.profilePic}
                    />
                  ) : (
                    <Image source={defaultUserImage} style={styles.profilePic} />
                  )}
                  <View style={styles.profileDetails}>
                    <Text style={styles.name}>{currPost?.userID?.username}</Text>
                    <Text style={styles.role}>
                      {currPost?.userID?.profileID?.profession} at{' '}
                      {currPost?.userID?.profileID?.company}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
              {/* <View>
                <MaterialCommunityIcons name="dots-vertical" size={20} color="#000" />
              </View> */}
            </View>
            
            <View style={styles.descDiv}>
              <RenderHTML
                baseStyle={{
                  color: '#000',
                  flexWrap: 'wrap',
                  overflow: 'hidden',
                  fontSize: 13,
                }}
                tagsStyles={{
                  p: {
                    marginBottom: 0,
                    marginTop: 0,
                    padding: 0,
                    lineHeight: 20,
                  },
                }}
                contentWidth={width}
                source={{
                  html: currPost?.description,
                }}
              />
            </View>
            <View style={{ height: 10 }}></View>

            {/* Cover Photo */}
            <PostCarousel images={currPost?.media} />

            {/* Action Buttons */}
            <View style={styles.bottomButtonParentContainer}>
              <View style={styles.bottomButtonsContainer}>
                {currPost?.liked ? (
                  <TouchableOpacity
                    onPress={() => handleDislikePost(curUser?._id, currPost?._id)}
                    style={styles.focusedBottomButtons}>
                    <MaterialCommunityIcons name="heart" size={22} color="#D81B60" />
                    <Text style={styles.buttonText}>like</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={() => handleLikePost(curUser?._id, currPost?._id)}
                    style={styles.bottomButtons}>
                    <MaterialCommunityIcons
                      name="heart-outline"
                      size={22}
                      color="#000"
                    />
                    <Text style={styles.buttonText}>like</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={sharePost}
                  style={styles.bottomButtons}>
                  <MaterialCommunityIcons
                    name="share-variant"
                    size={15}
                    color="#000"
                  />
                  <Text style={styles.buttonText}>Share</Text>
                </TouchableOpacity>
              </View>
              {/* <View>
                <TouchableOpacity>
                  <MaterialCommunityIcons name="bookmark" size={30} color="#1C9E5E" />
                </TouchableOpacity>
              </View> */}
            </View>

            <View style={styles.likesAndCommentsRow}>
              <View style={styles.likesInfo}>
                {currPost?.likes?.length > 0 && (
                  <View style={styles.likeProfilePreview}>
                                <View style={styles.avatarContainer}>
                                  <ImageBackground
                                    source={defaultUserImage} // adjust the path
                                    style={styles.background} 
                                    resizeMode="cover"
                                  >
                                    <Image 
                                      source={{uri:currPost?.likes?.[currPost?.likes.length-1]?.userID?.profileID?.profilePic}} 
                                      style={styles.categoryAvatar} 
                                    />
                                  </ImageBackground>
                                  { currPost?.likes?.length > 1 && <ImageBackground
                                    source={defaultUserImage} // adjust the path
                                    style={[styles.background, styles.overlappingAvatar, {marginRight: currPost?.likes?.length == 2 ? -15 : 0}]}
                                    resizeMode="cover"
                                  >
                                    <Image
                                      source={{uri:currPost?.likes?.[currPost?.likes.length-2]?.userID?.profileID?.profilePic}}
                                      style={[styles.categoryAvatar]}
                                    />
                                  </ImageBackground>}
                                  { currPost?.likes?.length > 2 && <ImageBackground
                                    source={defaultUserImage} // adjust the path
                                    style={[styles.background, styles.overlappingAvatar2]}
                                    resizeMode="cover"
                                  >
                                    <Image
                                      source={{uri:currPost?.likes?.[currPost?.likes.length-3]?.userID?.profileID?.profilePic}}
                                      style={[styles.categoryAvatar]}
                                    />
                                  </ImageBackground>}
                                </View>
                                <Text style={styles.likeText}>
                                  {currPost?.liked
                                    ? currPost?.likes?.length > 1
                                      ? `Liked by You and ${currPost?.likes?.length - 1} others`
                                      : 'You liked this'
                                    : currPost?.likes?.length > 1
                                      ? `${currPost?.likes?.[0]?.userID?.username || 'Someone'} and ${currPost?.likes?.length - 1
                                      } others`
                                      : `${currPost?.likes?.[0]?.userID?.username || 'Someone'}`}
                                </Text>
                              </View>
                )}
              </View>
            </View>
          </View>
          
          {/* Modal Component */}
          <Modal
            animationType="fade"
            transparent={true}
            visible={isReportModalVisible}
            onRequestClose={() => setisReportModalVisible(false)}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>Report Post</Text>

                <TextInput
                  style={styles.reportInput}
                  placeholder="Explain your issue..."
                  placeholderTextColor={"#888"}
                  maxLength={500}
                  value={reportText}
                  onChangeText={(e) => setReportText(e)}
                  multiline={true}
                  numberOfLines={4}
                />

                <View style={styles.modalButtonContainer}>
                  <TouchableOpacity style={styles.closeButton} onPress={() => setisReportModalVisible(false)}>
                    <Text style={styles.closeButtonText}>Close</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={loading ? styles.disabledReportButton : styles.reportButton}
                    onPress={handleReportPost}>
                    <Text style={styles.reportButtonText}>{loading ? "Reporting..." : "Report"}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </ScrollView>
      </View>
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  actionButton: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  deleteButton: {
    backgroundColor: "#D81B60",
  },
  listContainer: {
    padding: 16,
  },
  card: {
    width: width,
    overflow: 'hidden',
    marginBottom: 24,
    alignSelf: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    padding: 6,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 6,
  },
  topNav: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    width: width * 0.92,
  },
  profileInfo: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 0,
    width: width * 0.82,
  },
  profileDetails: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 0,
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
    color: '#000',
  },
  role: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  descDiv: {
    width: width * 0.92,
    display: 'flex',
    alignItems: 'flex-start',
  },
  description: {
    fontSize: 13,
    color: '#D81B60',
    fontWeight: '700',
  },
  bottomButtonsContainer: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bottomButtonParentContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    flexDirection: 'row',
    width: width * 0.92,
    paddingVertical: 12,
  },
  bottomButtons: {
    minWidth: width * 0.23,
    flex: 1,
    height: 28,
    borderRadius: 8,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#000',
    flexDirection: 'row',
    gap: 10,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 2,
    borderBottomWidth: 2,
  },
  focusedBottomButtons: {
    width: width * 0.22,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 2,
    borderBottomWidth: 2,
  },
  buttonText: {
    fontSize: 10,
    fontWeight: 'medium',
    color: '#000',
  },
  avatarContainer: {
    flexDirection: 'row',
    position: 'relative',
    // width: 56,
    height: 32,
    marginLeft: -2,
  },
  background: {
    width: 30,
    height: 30,
    borderRadius: 16,
    overflow: 'hidden',
  },
  categoryAvatar: {
    width: 30,
    height: 30,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    position: 'absolute',
    overflow: 'hidden',
  },
  overlappingAvatar: {
    left: -15,
  },
  overlappingAvatar2: {
    left: -30,
    marginRight: -30,
  },
  likesAndCommentsRow: {
    width: width * 0.92,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginTop: 6,
  },
  likesInfo: {
    width: width * 0.84,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  likeProfilePreview: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeText: {
    color: '#555',
    fontSize: 13,
    paddingLeft: 5,
  },
  ErrorText: {
    color: '#888',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "white",
    padding: 24,
    borderRadius: 12,
    width: "90%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: "#000",
  },
  reportInput: {
    width: "100%",
    maxHeight: 120,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#000',
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  modalButtonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 12,
  },
  closeButton: {
    flex: 1,
    backgroundColor: "#eee",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  closeButtonText: {
    color: "#555",
    fontSize: 15,
    fontWeight: '500',
  },
  reportButton: {
    flex: 1,
    backgroundColor: "#D81B60",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  disabledReportButton: {
    flex: 1,
    backgroundColor: "#f4a4c1",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  reportButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: '500',
  },
});