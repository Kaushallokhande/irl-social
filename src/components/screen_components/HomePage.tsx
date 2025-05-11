import React, {useCallback, useEffect, useState} from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Dimensions,
  ScrollView,
} from 'react-native';
import {apiCall} from '../../utils/api';
import Share from 'react-native-share';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../../redux/store';
const {width} = Dimensions.get('window');
import RenderHTML from 'react-native-render-html';
import {setPosts} from '../../redux/slices/contentSlice';
import {useNavigation} from '@react-navigation/native';
import {Routes} from '../../navigators/RouteNames';
import defaultUserImage from '../../assets/default_user.png';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import logo from '../../assets/logo.png';
import img from '../../assets/logo.png';
import IRLLogo from '../utils/IRLLogo';
import {decode} from 'html-entities';

const HomePage = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const curUser = useSelector((state: RootState) => state?.auth?.user);
  const posts = useSelector((state: RootState) => state?.content?.posts);
  console.log('posts', posts);
  // console.log(curUser);
  //   const keys = Object.keys(posts); // ['a', 'b', 'c']
  // const lastKey = keys[keys.length - 1];
  // const lastPost = posts[lastKey];

  // console.log("Last post:", lastPost);

  useEffect(() => {
    getPosts();
  }, []);
  const getPosts = async () => {
    try {
      const response = await apiCall(`/posts`, 'get');

      //   Correct this route to fetch only followed user's posts.
      //   const followedResponse = await apiCall(`/follow/followed-posts`, "post", { userId: curUser?._id });
      //   console.log("FOLLOWED RESPONSE = ",followedResponse);

      if (response?.statusCode === 200) {
        var tempRes = response?.data;
        for (let i = 0; i < tempRes?.length; i++) {
          if (
            tempRes[i]?.likes?.some(
              (like: {userID: {toString: () => any}}) =>
                like?.userID?.toString() === curUser?._id?.toString(),
            )
          ) {
            tempRes[i].liked = true;
          } else {
            tempRes[i].liked = false;
          }
          if (
            tempRes[i]?.comments?.some(
              (comment: {userID: {toString: () => any}}) =>
                comment?.userID?.toString() === curUser?._id?.toString(),
            )
          ) {
            tempRes[i].commented = true;
          }
          tempRes[i].numOfLikes = tempRes[i]?.likes?.length;
          tempRes[i].numOfComments = tempRes[i]?.comments?.length;
        }

        dispatch(setPosts({posts: tempRes}));
      }
    } catch (err) {
      console.error(err);
    }
  };
  const handleDislikePost = async (userID: any, postID: any) => {
    const tempLikes = posts.find(
      (post: {_id: any}) => post._id === postID,
    )?.numOfLikes;
    const updatedPosts = posts.map((post: {_id: any}) =>
      post._id === postID
        ? {...post, liked: false, numOfLikes: tempLikes - 1}
        : post,
    );
    dispatch(setPosts({posts: updatedPosts}));
    try {
      const response = await apiCall('/posts/dislike', 'post', {
        userID,
        postID,
      });

      if (response?.statusCode !== 200) {
        const updatedPosts = posts.map((post: {_id: any}) =>
          post._id === postID
            ? {...post, liked: true, numOfLikes: tempLikes}
            : post,
        );
        dispatch(setPosts({posts: updatedPosts}));
      }
    } catch (error) {
      const updatedPosts = posts.map((post: {_id: any}) =>
        post._id === postID
          ? {...post, liked: true, numOfLikes: tempLikes}
          : post,
      );
      dispatch(setPosts({posts: updatedPosts}));
      console.error('Dislike Post Error:', error);
    }
  };
  const handleLikePost = async (userID: any, postID: any) => {
    const tempLikes = posts.find(
      (post: {_id: any}) => post._id === postID,
    )?.numOfLikes;
    const updatedPosts = posts.map((post: {_id: any}) =>
      post._id === postID
        ? {...post, liked: true, numOfLikes: tempLikes + 1}
        : post,
    );
    dispatch(setPosts({posts: updatedPosts}));
    try {
      const response = await apiCall('/posts/like', 'post', {userID, postID});

      if (response?.statusCode !== 200) {
        const updatedPosts = posts.map((post: {_id: any}) =>
          post._id === postID
            ? {...post, liked: false, numOfLikes: tempLikes}
            : post,
        );
        dispatch(setPosts({posts: updatedPosts}));
      }
    } catch (error) {
      const updatedPosts = posts.map((post: {_id: any}) =>
        post._id === postID
          ? {...post, liked: false, numOfLikes: tempLikes}
          : post,
      );
      dispatch(setPosts({posts: updatedPosts}));
      console.error('Like Post Error:', error);
    }
  };
  function trimHtmlToTwoLines(html: string): string {
    if (!html) return '';

    const plainText = stripHtml(html);
    if (plainText.length <= 80 && countDisplayedLines(html) <= 2) {
      return html; // Return original HTML if within limits
    }

    let trimmedHtml = '';
    let charCount = 0;
    let lineCount = 0;
    let openTags: string[] = [];
    let insideTag = false;

    const regex = /(<[^>]+>)|([^<>]+)/g; // Match HTML tags and text separately
    let match;

    while ((match = regex.exec(html)) !== null) {
      const [fullMatch, tag, text] = match;

      if (tag) {
        if (tag.startsWith('<p') || tag.startsWith('<div')) {
          if (lineCount >= 2) break; // Stop at 2 lines
          lineCount++;
        }
        if (!tag.startsWith('</')) {
          openTags.push(tag);
        } else {
          openTags.pop();
        }
        trimmedHtml += tag;
      } else if (text) {
        const words = text.split(/\s+/);
        for (let word of words) {
          if (charCount + word.length > 80) break;
          trimmedHtml += (charCount === 0 ? '' : ' ') + word;
          charCount += word.length + 1;
        }
      }

      if (charCount >= 80) break;
    }

    // Close any open tags to maintain valid HTML
    while (openTags.length) {
      const tag = openTags.pop();
      if (tag) {
        const tagName = tag.match(/<(\w+)/)?.[1];
        if (tagName) trimmedHtml += `</${tagName}>`;
      }
    }

    return trimmedHtml; // Return valid trimmed HTML
  }
  function showReadMore(html: string): boolean {
    return stripHtml(html).length > 80 || countDisplayedLines(html) > 2;
  }
  function stripHtml(html: string): string {
    return html
      .replace(/<br\s*\/?>/gi, '\n') // Convert <br> to newline
      .replace(/<[^>]*>/g, ''); // Remove other HTML tags
  }
  function countDisplayedLines(html: string): number {
    return (html.match(/<(p|div)[^>]*>/g) || []).length;
  }
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await getPosts();
    setRefreshing(false);
  }, []);
  //  const getProfileByuserID = async (userID => {
  //   try {
  //     const response = await apiCall(`/users/${userID}`, 'get');
  //     if (response?.statusCode === 200) {
  //       return response?.data;
  //     }
  //   } catch (error) {
  //     console.error('Error fetching user profile:', error);
  //   }
  //   return null;
  // };

  // const getLikeText = async (likes, curUser) => {
  //   if (!likes || likes.length === 0) return '';

  //   if (likes.length === 1) {
  //     const likerProfile = await getProfileByuserID(likes[0]?.userID);
  //     return `liked by ${likerProfile?.username || 'someone'}`;
  //   }

  //   const otherLikers = likes.filter(like => like?.userID !== curUser?._id);
  //   const userLiked = likes.some(like => like?.userID === curUser?._id);

  //   if (userLiked) {
  //     if (otherLikers.length === 0) {
  //       return 'you liked this';
  //     } else if (otherLikers.length === 1) {
  //       const otherUser = await getProfileByuserID(otherLikers[0]?.userID);
  //       return `liked by you and ${otherUser?.username || '1 other'}`;
  //     } else {
  //       return `liked by you and ${otherLikers.length} others`;
  //     }
  //   } else {
  //     const first = await getProfileByuserID(otherLikers[0]?.userID);
  //     if (otherLikers.length === 1) {
  //       return `liked by ${first?.username}`;
  //     } else if (otherLikers.length === 2) {
  //       const second = await getProfileByuserID(otherLikers[1]?.userID);
  //       return `liked by ${first?.username} and ${second?.username}`;
  //     } else {
  //       return `liked by ${first?.username} and ${
  //         otherLikers.length - 1
  //       } others`;
  //     }
  //   }
  // };
  const sharePost = async postData => {
    console.log('pp', postData);
    const options = {
      title: 'Share Post',
      message:
        `Hey, check out this post by ${postData?.userID.username} on IRL Social:\n\n` +
        `https://www.app.irlsocial.in/post/${postData?._id}\n\n` +
        `If you found this Social Networking app useful, join here:\n` +
        `https://www.app.irlsocial.in!`,
    };

    try {
      await Share.open(options);
    } catch (error) {
      console.error('Error sharing post:', error);
    }
  };

  const renderProfile = ({item}) => (
    <View style={styles?.card}>
      <View style={styles?.topNav}>
        <View>
          <TouchableOpacity
            onPress={() => {
              navigation.navigate(Routes.main.Profile, {
                userID: item?.userID._id,
              });
            }}
            style={styles?.profileInfo}>
            {item?.userID?.profileID?.profilePic ? (
              <Image
                source={{uri: item?.userID?.profileID?.profilePic}}
                style={styles?.profilePic}
              />
            ) : (
              <Image source={defaultUserImage} style={styles?.profilePic} />
            )}
            <View style={styles?.profileDetails}>
              <Text style={styles?.name}>{item?.userID?.username}</Text>
              <Text style={styles?.role}>
                {item?.userID?.profileID?.profession} at{' '}
                {item?.userID?.profileID?.company}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
        <View>
          <MaterialCommunityIcons name="dots-vertical" size={20} color="#000" />
        </View>
      </View>
      <RenderHTML
        baseStyle={{
          color: '#000',
          flexWrap: 'wrap',
          overflow: 'hidden',
          fontSize: 13,
          // marginBottom: 10,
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
          html: `${trimHtmlToTwoLines(item?.description)} ${
            showReadMore(item?.description) ? '...' : ''
          }`,
        }}
      />
      {showReadMore(item?.description) && (
        <TouchableOpacity
          onPress={() => {
            navigation.navigate(Routes.main.Post, {post: item});
          }}>
          <Text style={styles.description}>Read more...</Text>
        </TouchableOpacity>
      )}
      <View style={{height: 10}}></View>

      {/* Cover Photo */}
      <Image source={{uri: item?.media[0]}} style={styles?.coverPhoto} />

      {/* Know More Button */}
      <View style={styles?.bottomButtonParentContainer}>
        <View style={styles?.bottomButtonsContainer}>
          {item?.liked ? (
            <TouchableOpacity
              onPress={() => handleDislikePost(curUser?._id, item?._id)}
              style={styles?.focusedBottomButtons}>
              <MaterialCommunityIcons name="heart" size={22} color="#D81B60" />
              {/* <Text style={styles?.focusedButtonText}>{item?.numOfLikes}</Text> */}
              <Text style={styles?.buttonText}>like</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => handleLikePost(curUser?._id, item?._id)}
              style={styles?.bottomButtons}>
              <MaterialCommunityIcons
                name="heart-outline"
                size={22}
                color="#000"
              />
              {/* <Text style={styles?.buttonText}>{item?.numOfLikes}</Text> */}
              <Text style={styles?.buttonText}>like</Text>
            </TouchableOpacity>
          )}
          {/* <TouchableOpacity
            onPress={() => {
              navigation.navigate(Routes.main.Post, {post: item});
            }}
            style={styles?.bottomButtons}>
            <Text style={styles?.buttonText}>Comment</Text>
            <MaterialCommunityIcons
              name="comment-outline"
              size={20}
              color="#000"
            />
            <Text style={styles?.buttonText}>{item?.numOfComments}</Text>
            <Text style={styles?.buttonText}>Comment</Text>
          </TouchableOpacity> */}
          <TouchableOpacity
            onPress={() => sharePost(item)}
            style={styles?.bottomButtons}>
            <MaterialCommunityIcons
              name="share-variant"
              size={15}
              color="#000"
            />
            <Text style={styles?.buttonText}>Share</Text>
          </TouchableOpacity>
        </View>
        <View>
          <TouchableOpacity>
            <MaterialCommunityIcons name="bookmark" size={30} color="#1C9E5E" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.likesAndCommentsRow}>
        <View style={styles.likesInfo}>
          {item?.likes?.length > 0 && (
            <View style={styles.likeProfilePreview}>
              {/* <View style={styles.likeIconCircle}>
                <Image
                  style={{width: 30, height: 30}}
                  source={item?.likes?.[0]?.profilePic || defaultUserImage}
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
                {item?.liked
                  ? item?.likes?.length > 1
                    ? `Liked by You and ${item?.likes?.length - 1} others`
                    : 'You liked this'
                  : item?.likes?.length > 1
                  ? `${item?.likes?.[0]?.username || 'Someone'} and ${
                      item?.likes?.length - 1
                    } others`
                  : `${item?.likes?.[0]?.username || 'Someone'}`}
              </Text>
            </View>
          )}
        </View>
        {/* <Text style={styles.commentCountText}>
          {item?.numOfComments || 0} comments
        </Text> */}
      </View>
    </View>
  );

  if (posts === null) return <Text style={styles.ErrorText}>Loading</Text>;
  else if (posts?.length === 0)
    return <Text style={styles.ErrorText}>No profiles found</Text>;
  else if (posts && posts?.length !== 0)
    return (
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 15,
            backgroundColor: '#fff',
          }}>
          <View style={styles.logo}>
            <Image
              source={logo}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
          <View>
            <TouchableOpacity
              onPress={() => navigation.navigate(Routes.main.ChatListPage)}>
              <MaterialCommunityIcons
                name="send-outline"
                size={30}
                color="#000"
                style={{transform: [{rotate: '-45deg'}]}}
              />
            </TouchableOpacity>
          </View>
        </View>
        {/* <View style={styles?.addPostSection}>
          <TouchableOpacity
            onPress={() => {
              navigation.navigate(Routes.main.Profile, {userID: curUser?._id});
            }}
            style={styles?.imageContainer}>
            <Image
              source={{uri: curUser?.profileID?.profilePic}}
              style={styles?.addPostUserPic}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              navigation.navigate(Routes.main.AddPost);
            }}
            style={styles?.buttonContainer}>
            <Text style={styles?.addPostButtonText}>Start a post...</Text>
          </TouchableOpacity>
        </View>  */}

        <View style={styles?.listContainer}>
          {posts?.map(item => (
            <View key={item?._id}>{renderProfile({item})}</View>
          ))}
        </View>
      </ScrollView>
    );
};

const styles = StyleSheet.create({
  listContainer: {
    padding: 16,
  },
  topNav: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    width: width * 0.82,
  },
  logo: {
    alignItems: 'center',
    justifyContent: 'center',
    
  },
  logoImage: {
    width: 70,  // adjust as needed
    height: 50,
  },
  card: {
    width: width * 0.9,
    backgroundColor: '#fff',
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 24,
    alignSelf: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 7,
    padding: 16,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 4,
    borderBottomWidth: 4,
  },
  coverPhoto: {
    width: width * 0.82,
    height: width * 1.1,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  profileInfo: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 0,
    // borderWidth: 1,
    // borderColor: '#ccc',
    width: width * 0.7,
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
    color: '#000',
  },
  role: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: '#D81B60',
    fontWeight: '700',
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
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // width: '85%',
    gap: 8,
    //paddingVertical: 12,
  },
  bottomButtonParentContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    flexDirection: 'row',
    width: width * 0.82,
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
  focusedButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#FFFF',
    padding: 2,
  },
  buttonText: {
    fontSize: 10,
    fontWeight: 'medium',
    color: '#000',
  },
  likeIconCircle: {
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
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
  smallProfilePic: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 6,
  },
  likeText: {
    color: '#555',
    fontSize: 13,
  },
  commentCountText: {
    color: '#555',
    fontSize: 13,
  },
  ErrorText: {
    color: '#888',
    fontSize: 14,
    fontWeight: 'bold',
  },
  addPostSection: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: width * 0.9,
    backgroundColor: '#fff',
    borderRadius: 15,
    overflow: 'hidden',
    alignSelf: 'center',
    shadowColor: '#999',
    elevation: 7,
    marginTop: 10,
    padding: 10,
  },
  addPostUserPic: {
    width: 50,
    height: 50,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  imageContainer: {
    height: 50,
    width: 50,
    borderRadius: 15,
    backgroundColor: '#f1f1f1',
    overflow: 'hidden',
    marginRight: 5,
    marginLeft: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    flex: 1,
    height: 50,
    borderRadius: 15,
    backgroundColor: '#f1f1f1',
    overflow: 'hidden',
    marginRight: 5,
    marginLeft: 10,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingLeft: 20,
  },
  addPostButtonText: {
    fontSize: 16,
    color: '#888',
  },
});

export default HomePage;
