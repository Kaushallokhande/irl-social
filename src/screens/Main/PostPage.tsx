import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions, ScrollView, TextInput, Modal, RefreshControl  } from 'react-native'
import React, { useCallback, useEffect, useRef, useState } from 'react'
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
import img from '../../assets/logo.png'
import LinearGradient from 'react-native-linear-gradient';

export default function PostPage({navigation}) {
    const dispatch = useDispatch();
    const route = useRoute();
    const post = route?.params?.post || null;
    const [currPost, setCurrPost] = useState(null);
    const posts = useSelector((state: RootState) => state?.content?.posts);
    const curUser = useSelector((state: RootState) => state?.auth?.user);
    const [comment, setComment] = useState('');
    const [numOfLikes, setNumOfLikes] = useState(0);
    const [numOfComments, setNumOfComments] = useState(0);
    const [isMyPost, setIsMyPost] = useState(false);
    const [loading, setLoading] = useState(false);
    const [reportText, setReportText] = useState('');
    const [isReportModalVisible, setisReportModalVisible] = useState(false);
    const scrollViewRef = useRef(null);
    const [refreshing, setRefreshing] = useState(false);
    
    useEffect(() => {
      if (scrollViewRef.current) {
          scrollViewRef.current.scrollToEnd({ animated: true });
      }
    }, [currPost?.comments]);
    useFocusEffect(
      useCallback(() => {
        handleFetchPost();
      },[]),
    );
    useEffect(() => {
        if (post) {
            // setCurrPost(post);
            setIsMyPost(post?.userID?._id?.toString() === curUser?._id?.toString());
            setNumOfLikes(post?.likes?.length || 0);
            setNumOfComments(post?.comments?.length || 0);
            fetchIsLiked();
        }
    }, [post]);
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
    const handleComment = async () => {
      if (comment.trim() === '') {
        showToast("Write comment to post");
      } else {
        const newComment = {
          userID: curUser?._id,
          text: comment,
          postID: post?._id
        };
        const res = await apiCall('/posts/comment', "post", newComment);
        if(res.statusCode !== 200) {
          showToast("Something went wrong");
          return;
        }
        const commentToBeAdded = {
          userID: {
            profileID: {
              profilePic: curUser?.profileID?.profilePic
            },
            username: curUser?.username
          },
          text: comment
        };
        
        setCurrPost(prevPost => ({
          ...prevPost, 
          comments: [...prevPost?.comments, commentToBeAdded] 
        }));
        const updatedPosts = posts.map((post: { _id: any; }) =>
          post?._id === currPost?._id ? { ...post, comments: [...post?.comments, commentToBeAdded] } : post
        );
        dispatch(setPosts({ posts: updatedPosts }));
        setComment('');
      }
    };
    const sharePost = async () => {
        const options = {
            title: "Share Profile",
            message: `Hey, check out this post on IRL Social: https://www.app.irlsocial.in/post/${post?._id} \n \nIf you found this Social Networking app useful, join at : https://www.app.irlsocial.in!`,
        };

        try {
            await Share.open(options);
        } catch (error) {
            console.log("Error sharing profile:", error);
        }
    }
    const handleDeletePost = async () => {
      try {
        const response = await apiCall(`/posts/${post?._id}`, "delete");
        if (response.statusCode === 200) {
          const updatedPosts = posts.filter(p => p._id !== post?._id);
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
      if(loading) return;
      if(!reportText || reportText=="") return showToast("Please enter your issue !");
      setLoading(true);
      try {
          const response = await apiCall(`/report`, "post", { 
              userID: curUser?._id, 
              reportType: "Post Report",
              email: curUser?.email, 
              description: reportText,
              postID: post?._id
          });
          console.log(response);
          if (response.statusCode === 201) {
              setReportText("");
              setisReportModalVisible(false);
              showToast("Post reported successfully!");    
          } else {
              showToast(response.message);
          }
      } catch (error) {
          console.log(error);
          showToast("Failed to submit report");
      }
      setLoading(false);
    };
    const fetchIsLiked = () => {
      const liked = post?.likes?.some(like => like?.userID === curUser?._id);
      const tempPost = { ...post };
      tempPost.liked = liked;
      setCurrPost(tempPost);
    };
    const handleFetchPost = async () => {
      try {
        const response = await apiCall(`/posts/${post?._id}`, "get");
        if (response.statusCode === 200) {
          setCurrPost(response.data);
        } else {
          showToast("Something went wrong");
        }
      } catch (error) {
        console.error("Error fetching post:", error);
      }
    }
    const onRefresh = useCallback(async () => {
      setRefreshing(true);
      await handleFetchPost();
      fetchIsLiked();
      setRefreshing(false);
  }, []);

    if(currPost==null)
      return <View><Text>Loading...</Text></View>
    else
      return (
        <View style={styles?.listContainer}>
          <View style={styles.headerContainer}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <MaterialCommunityIcons name="arrow-left" size={30} color="#333" />
            </TouchableOpacity>
            <View style={{flexDirection: "row", gap: 14}}>
              { isMyPost && <TouchableOpacity 
                style={{backgroundColor: "#fff", borderRadius: 10, flexDirection: "row", aligncurrPosts: "center", padding: 10, elevation: 4}}
                onPress={()=>navigation.navigate(Routes.main.EditPost, {postData: currPost})}>
                <MaterialCommunityIcons name="pencil" size={22} color="#D81B60" />
              </TouchableOpacity>}
              { isMyPost && <TouchableOpacity 
                style={{backgroundColor: "#D81B60", borderRadius: 10, flexDirection: "row", aligncurrPosts: "center", padding: 10, elevation: 4}}
                onPress={handleDeletePost}>
                <MaterialCommunityIcons name="trash-can" size={22} color="#FFF" />
              </TouchableOpacity>}
            </View>
            
            { isMyPost==false && <TouchableOpacity 
              style={{backgroundColor: "#D81B60", gap: 10,  borderRadius: 10, flexDirection: "row", aligncurrPosts: "center", padding: 10, elevation: 4}}
              onPress={()=>{
                if(!loading)
                  setisReportModalVisible(true);
              }}>
              { loading 
                ? <SpinningLoader /> 
                : <MaterialCommunityIcons name="alert" size={20} color="#FFF" />
              }
            </TouchableOpacity>}
          </View>
          <ScrollView 
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            nestedScrollEnabled={true}>
            <View style={styles?.card}>
              {/* Profile Information */}
              <TouchableOpacity 
                  onPress={()=>{
                    navigation.navigate(Routes.main.Profile, {userID: currPost?.userID?._id});
                  }}
                  style={styles?.profileInfo}>
                  { currPost?.userID?.profileID?.profilePic
                    ? <Image source={{ uri: currPost?.userID?.profileID?.profilePic }} style={styles?.profilePic} />
                    : <Image source={defaultUserImage} style={styles?.profilePic} />
                  }
                  <View style={styles?.profileDetails}>
                      <Text style={styles?.name}>{currPost?.userID?.username}</Text>
                      <Text style={styles?.role}>{currPost?.userID?.profileID?.profession} at {currPost?.userID?.profileID?.company}</Text>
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
                tagsStyles={{
                  p: {
                      marginBottom: 0,
                      marginTop: 0,
                      padding: 0,
                      lineHeight: 20,
                  }
              }}
                contentWidth={width} 
                source={{ html: currPost?.description }} 
              />
              
              {/* Cover Photo */}
              <PostCarousel images={currPost?.media} />
              {/* <Image source={{ uri: currPost?.media[0] }} style={styles?.coverPhoto} resizeMode='contain' /> */}
              
              {/* { currPost?.comments?.length > 0 && 
                <View style={styles?.commentOuterContainer}>
                  <Text style={styles?.commentsTitle}>Comments ({numOfComments})</Text>
                  <View>
                    <LinearGradient
                      colors={["transparent", "#f1f1f1"]} // Black to Transparent
                      start={{ x: 0.5, y: 1 }}
                      end={{ x: 0.5, y: 0 }}
                      style={{ height: 20, width: "100%", position: "absolute",
                        top: 0, left: 0, right: 0, zIndex: 1,
                      }}
                    />
                    <ScrollView ref={scrollViewRef} style={styles?.commentContainer} nestedScrollEnabled={true}>
                      { currPost?.comments?.map((comment: any, index: number) => (
                        <View key={index} style={styles?.commentInnerContainer}>
                          <TouchableOpacity 
                            onPress={()=>navigation.navigate(Routes.main.Profile, {userID: comment?.userID?._id})}
                            style={styles?.commenterDetails}>
                            { comment?.userID?.profileID?.profilePic
                              ? <Image source={{ uri: comment?.userID?.profileID?.profilePic }} style={styles?.commentProfilePic} />
                              : <Image source={defaultUserImage} style={styles?.commentProfilePic} />
                            }
                            <Text style={styles?.commentName}>{comment?.userID?.username}</Text>
                          </TouchableOpacity>
                          <Text style={styles?.commentText}>{comment?.text}</Text>
                        </View>
                      ))}
                    </ScrollView>
                  </View>
                </View>
              } */}
              {/* Bottom Button */}
              <View style={styles?.bottomButtonsContainer}>
                  {/* { currPost?.liked
                      ? <TouchableOpacity 
                          onPress={()=>handleDislikePost(curUser?._id, currPost?._id)}
                          style={styles?.focusedBottomButtons}>
                          <MaterialCommunityIcons name="heart" size={22} color="#000" />
                          <Text style={styles?.focusedButtonText}>{numOfLikes}</Text>
                      </TouchableOpacity>
                      : <TouchableOpacity 
                          onPress={()=>handleLikePost(curUser?._id, currPost?._id)}
                          style={styles?.bottomButtons}>
                          <MaterialCommunityIcons name="heart-outline" size={22} color="#000" />
                          <Text style={styles?.buttonText}>{numOfLikes}</Text>
                      </TouchableOpacity>
                  } */}
                   {currPost?.liked ? (
                              <TouchableOpacity
                                onPress={() => handleDislikePost(curUser?._id, currPost?._id)}
                                style={styles?.focusedBottomButtons}>
                                <MaterialCommunityIcons name="heart" size={22} color="#D81B60" />
                                {/* <Text style={styles?.focusedButtonText}>{currPost?.numOfLikes}</Text> */}
                                <Text style={styles?.buttonText}>like</Text>
                              </TouchableOpacity>
                            ) : (
                              <TouchableOpacity
                                onPress={() => handleLikePost(curUser?._id, currPost?._id)}
                                style={styles?.bottomButtons}>
                                <MaterialCommunityIcons
                                  name="heart-outline"
                                  size={22}
                                  color="#000"
                                />
                                {/* <Text style={styles?.buttonText}>{currPost?.numOfLikes}</Text> */}
                                <Text style={styles?.buttonText}>like</Text>
                              </TouchableOpacity>
                            )}
                  <TouchableOpacity 
                      onPress={()=>{
                        sharePost();
                      }} 
                      style={styles?.bottomButtons}>
                      <Text style={styles?.buttonText}>Share</Text>
                  </TouchableOpacity>
              </View>


               <View style={styles.likesAndCommentsRow}>
                      <View style={styles.likesInfo}>
                        {currPost?.likes?.length > 0 && (
                          <View style={styles.likeProfilePreview}>
                            {/* <View style={styles.likeIconCircle}>
                              <Image
                                style={{width: 30, height: 30}}
                                source={currPost?.likes?.[0]?.profilePic || defaultUserImage}
                              />
                            </View> */}
                            <View style={styles.avatarContainer}>
                              <Image source={img} style={styles.categoryAvatar} />
              
                              <Image
                                source={img}
                                style={[styles.categoryAvatar, styles.overlappingAvatar]}
                              />
                              <Image
                                source={img}
                                style={[styles.categoryAvatar, styles.overlappingAvatar2]}
                              />
                            </View>
                            <Text style={styles.likeText}>
                              {currPost?.liked
                                ? currPost?.likes?.length > 1
                                  ? `Liked by You and ${currPost?.likes?.length - 1} others`
                                  : 'You liked this'
                                : currPost?.likes?.length > 1
                                ? `${currPost?.likes?.[0]?.username || 'Someone'} and ${
                                    currPost?.likes?.length - 1
                                  } others`
                                : `${currPost?.likes?.[0]?.username || 'Someone'}`}
                            </Text>
                          </View>
                        )}
                      </View>
                      {/* <Text style={styles.commentCountText}>
                        {currPost?.numOfComments || 0} comments
                      </Text> */}
                    </View>
                  </View>
              {/* <View style={styles?.bottomButtonsContainer}>
                <TextInput 
                  style={styles?.commentInput}
                  placeholder="Write a comment..."
                  placeholderTextColor={"#888"}
                  maxLength={500}
                  value={comment}
                  onChangeText={(e)=>setComment(e)}
                />
                <TouchableOpacity 
                      onPress={handleComment} 
                      style={ comment.length>0 ? styles?.commentButtonFocused : styles?.commentButton}>
                      <MaterialCommunityIcons 
                        name="send" 
                        size={25} 
                        color={comment.length>0 ? "#fff" : "#D81B60"} />
                  </TouchableOpacity>
              </View> */}
            {/* </View> */}
            {/* Modal Component */}
            <Modal
              animationType="fade"
              transparent={true}
              visible={isReportModalVisible}
              onRequestClose={() => setisReportModalVisible(false)}
            >
              <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalText}>Report Post</Text>
                  
                  <TextInput 
                    style={styles?.reportInput}
                    placeholder="Explain your issue..."
                    placeholderTextColor={"#888"}
                    maxLength={500}
                    value={reportText}
                    onChangeText={(e)=>setReportText(e)}
                    multiline={true}
                    numberOfLines={4}
                  />
                  {/* Modal Button */}

                  <View style={{display: "flex", flexDirection: "row", justifyContent: "space-between", width: "100%", gap: 20}}>
                    <TouchableOpacity style={styles.closeButton} onPress={() => setisReportModalVisible(false)}>
                      <Text style={styles.closeButtonText}>Close</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                      style={ loading ? styles.disabledReportButton : styles.reportButton} 
                      onPress={handleReportPost}>
                      <Text style={styles.reportButtonText}>{loading ? "Reporting..." : "Report"}</Text>
                    </TouchableOpacity>
                  </View>
                  

                </View>
              </View>
            </Modal>
          </ScrollView>
        </View>
      )
}


  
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
      objectFit: "contain"
  },
  profileInfo: {
      display: 'flex',
      flexDirection: 'row',
      aligncurrPosts: 'center',
      gap: 8,
      marginBottom: 12,
      width: width * 0.82,
  },
  profileDetails: {
      display: 'flex',
      flexDirection: 'column',
      aligncurrPosts: 'flex-start',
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
  deleteButtonText: {
      fontSize: 14,
      fontWeight: '600',
      textAlign: 'center',
      color: "#FFF",
      marginRight: 10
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
      color: "#000",
  },
  interestsContainer: {
      marginBottom: 16,
      display: 'flex',
      flexDirection: 'row',
      aligncurrPosts: 'center',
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
      aligncurrPosts: 'center',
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
      aligncurrPosts: 'center',
      justifyContent: 'space-between',
  },
  bottomButtons: {
      width: width * 0.40,
      height: 40,
      borderRadius: 8,
      aligncurrPosts: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: '#000',
      borderTopWidth:1,
      borderLeftWidth:1,
      borderRightWidth:2,
      borderBottomWidth:2,
      flexDirection: "row",
      gap: 10,
  },
  focusedBottomButtons: {
      width: width * 0.40,
      height: 40,
      borderRadius: 8,
      //backgroundColor: '#D81B60',
      borderTopWidth:1,
      borderLeftWidth:1,
      borderRightWidth:2,
      borderBottomWidth:2,
      borderWidth:1,
      aligncurrPosts: 'center',
      justifyContent: 'center',
      flexDirection: "row",
      gap: 10,
  },
  focusedButtonText: {
      fontSize: 14,
      fontWeight: 'bold',
      color: "#FFFFFF"
    
  },
  buttonText: {
      fontSize: 14,
      fontWeight: 'medium',
      color: "#000",
      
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
    aligncurrPosts: "center",
  },
  modalContent: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    width: "90%",
    aligncurrPosts: "center",
  },
  modalText: {
    fontSize: 18,
    marginBottom: 10,
    color: "#000"
  },
  closeButton: {
    flex: 1,
    marginTop: 10,
    backgroundColor: "#888",
    padding: 10,
    borderRadius: 10,
    display: "flex",
    justifyContent: "center",
    aligncurrPosts: "center"
  },
  closeButtonText: {
    color: "#fff",
    fontSize: 16,
  },
  reportButton: {
    flex: 1,
    marginTop: 10,
    backgroundColor: "#D81B60",
    padding: 10,
    borderRadius: 10,
    display: "flex",
    justifyContent: "center",
    aligncurrPosts: "center"
  },
  disabledReportButton: {
    flex: 1,
    marginTop: 10,
    backgroundColor: "#f4a4c1",
    padding: 10,
    borderRadius: 10,
    display: "flex",
    justifyContent: "center",
    aligncurrPosts: "center"
  },
  reportButtonText: {
    color: "#fff",
    fontSize: 16,
  },
  reportInput: {
    width: "100%",
    maxHeight: 105,
    backgroundColor: '#FFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#888",
    paddingVertical: 10,
    paddingHorizontal: 10,
    paddingLeft: 20,
    fontSize: 16,
    color: '#000',
    textAlignVertical: 'top'
  },
  commentOuterContainer: {
    display: "flex",
    flexDirection: "column",
    padding: 15,
    backgroundColor: "#f1f1f1",
    borderRadius: 15,
  },
  commentContainer: {
    maxHeight: 250,
    overflow: "scroll",
  },
  commentInnerContainer: {
    padding :10,
    backgroundColor: "#fff",
    marginBottom: 5,
    borderRadius: 8
  },
  commentsTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
    marginVertical: 4,
  },
  commenterDetails: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "flex-start",
    aligncurrPosts: "center",
    gap: 10,
    marginBottom: 5
  },
  commentProfilePic: {
    height: 30,
    width: 30,
    borderRadius: 20,
  },
  commentName: {
    fontSize: 14,
    color: "#000"
  },
  commentText: {
    fontSize: 14,
    color: "#000"
  },
  headerContainer: {
    padding: 15,
    paddingTop: 0,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    aligncurrPosts: "center",
  }, 
  commentInput: {
    width: "80%",
    marginRight: 10,
    height: 45,
    backgroundColor: '#FFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#888",
    paddingVertical: 10,
    paddingHorizontal: 10,
    paddingLeft: 20,
    fontSize: 16,
    color: '#000',
  },
  commentButton: {
    width: "15%",
    height: 45,
    borderRadius: 10,
    aligncurrPosts: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D81B60',
  },
  commentButtonFocused: {
    width: "15%",
    height: 45,
    borderRadius: 8,
    aligncurrPosts: 'center',
    justifyContent: 'center',
    backgroundColor: '#D81B60',
  },
  avatarContainer: {
    flexDirection: 'row',
    position: 'relative',
    width: 56,
    height: 32,
    marginLeft: -2,
    gap: 5,
  },
  categoryAvatar: {
    width: 30,
    height: 30,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    position: 'absolute',
    marginLeft: -2,
  },
  overlappingAvatar: {
    left: 15,
  },
  overlappingAvatar2: {
    left: 30,
  },
  likesAndCommentsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginTop: 10,
  },
  likesInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeProfilePreview: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likeText: {
    color: '#555',
    fontSize: 13,
  },
 
});