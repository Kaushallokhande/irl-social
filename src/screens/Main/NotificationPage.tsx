// import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native'
// import React, { useEffect, useState } from 'react'
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import { useDispatch, useSelector } from 'react-redux';
// import { showToast } from '../../utils/error';
// import { apiCall } from '../../utils/api';
// import { Routes } from '../../navigators/RouteNames';
// import { setBookReqs, setConnReqs, setNotifications } from '../../redux/slices/contentSlice';
// import { RootState } from '../../redux/store';
// import defaultUserImage from "../../assets/default_user.png";

// export default function NotificationPage({navigation}) {
//   const dispatch = useDispatch();
//   const [connectionRequests, setConnectionRequests] = useState([]);
//   const [bookingRequests, setBookingRequests] = useState([]);
//   const [notificationList, setNotificationList] = useState([]);
//   const connReqs = useSelector((state: RootState) => state.content.connReqs);
//   const bookReqs = useSelector((state: RootState) => state.content.bookReqs);
//   const notifications = useSelector((state: RootState) => state.content.notifications);
//   const curUser = useSelector((state: RootState) => state.auth.user);

//   useEffect(()=>{
//     setConnectionRequests(connReqs);
//     setBookingRequests(bookReqs);
//     setNotificationList(notifications);
//   },[connReqs, bookReqs, notifications]);

//   useEffect(()=>{
//     setConnectionRequests(connReqs);
//     setBookingRequests(bookReqs);
//     setNotificationList(notifications);
//     fetchConnectionRequests();
//     fetchBookingRequests();
//     fetchNotifications();
//   },[]);

//   const fetchConnectionRequests = async () => {
//     try {
//       const response = await apiCall(`/connect/requested/${curUser?._id}`,"get");
//       if(response.statusCode === 200) {
//         setConnectionRequests(response.data);
//         dispatch(setConnReqs({ connReqs: response.data }));
//       }
//     } catch (error) {
//       showToast("Error while fetching connection requests");
//     }
//   };

//   const fetchBookingRequests = async () => {
//     try {
//       const response = await apiCall(`/book/bookings-for-me?userId=${curUser?._id}&status=pending`, "get");
//       if(response.statusCode === 200) {
//         setBookingRequests(response.data);
//         dispatch(setBookReqs({ bookReqs: response.data }));
//       }
//     } catch (error) {
//       showToast("Error while fetching booking requests");
//     }
//   };

//   const fetchNotifications = async () => {
//     try {
//       const response = await apiCall(`/notification/notifications/${curUser?._id}`,"get");
//       if(response.statusCode === 200) {
//         setNotificationList(response.data);
//         dispatch(setNotifications({ notifications: response.data }));
//       }
//     } catch (error) {
//       showToast("Error while fetching notifications");
//     }
//   };

//   return (
//     <ScrollView style={styles.container}>

//       {/* Requests Header */}
//       <View style={styles.header}>
//         <Text style={styles.headingText}>Requests</Text>
//       </View>

//       {/* Booking Request Button */}
//       <TouchableOpacity
//         onPress={()=>navigation.navigate(Routes.main.BookingRequestPage)}
//         style={styles.blockContainer}>
//         <View style={styles.innerBlockContainer}>
//             <MaterialCommunityIcons name="calendar" size={24} color="#000" />
//             <View>
//               <Text style={styles.bigText}>Booking Requests</Text>
//               <Text style={styles.smallText}>You have {bookingRequests ? bookingRequests?.length : "0"} booking requests</Text>
//             </View>

//         </View>
//         <MaterialCommunityIcons name="send" size={24} color="#888" />
//       </TouchableOpacity>

//       {/* Connection Request Button */}
//       <TouchableOpacity
//         onPress={()=>navigation.navigate(Routes.main.ConnectionRequestPage)}
//         style={styles.blockContainer}>
//         <View style={styles.innerBlockContainer}>
//             <MaterialCommunityIcons name="human-greeting-variant" size={24} color="#000" />
//             <View>
//               <Text style={styles.bigText}>Connection Requests</Text>
//               <Text style={styles.smallText}>You have {connectionRequests ? connectionRequests?.length : "0"} connection requests</Text>
//             </View>
//         </View>
//         <MaterialCommunityIcons name="send" size={24} color="#888" />
//       </TouchableOpacity>

//       {/* Notification Header */}
//       <View style={styles.header}>
//         <Text style={styles.headingText}>Notifications</Text>
//       </View>

//       {/* Notification List */}
//       { notificationList && notificationList?.length > 0 &&
//         notificationList.map((notification, index) => (
//           <View key={index} style={styles.notificationBlock}>
//             { notification?.type=="message" &&
//               <TouchableOpacity
//                 onPress={() => {
//                   navigation.navigate(Routes.main.Chat, {
//                     profileID: notification?.message?.msg_sender_connectly_id?.profileID?._id,
//                     conversationID: notification?.message?.msg_conversation_hash
//                   });
//                 }}
//                 style={styles.innerBlockContainer}>
//                 { notification?.message?.msg_sender_connectly_id?.profileID?.profilePic
//                   ? <Image source={{ uri: notification?.message?.msg_sender_connectly_id?.profileID?.profilePic }} style={styles.profileImage} />
//                   : <Image source={defaultUserImage} style={styles.profileImage} />
//                 }
//                 <View>
//                   <Text style={styles.mediumText}>
//                     {notification?.message?.msg_sender_connectly_id?.profileID?.username.split(" ")[0]} sent a new message !
//                   </Text>
//                   <Text style={styles.smallText}>
//                     {notification?.message?.msg_text?.length > 25 ? notification?.message?.msg_text.slice(0, 25)+"..." : notification?.message?.msg_text}
//                   </Text>
//                 </View>
//               </TouchableOpacity>
//             }
//             <MaterialCommunityIcons name="chevron-right" size={24} color="#888" />
//           </View>
//       ))}
//     </ScrollView>
//   )
// }

// const styles= StyleSheet.create({
//     container: {
//         flex: 1,
//         backgroundColor: '#fff',
//         gap: 20,
//         paddingHorizontal: 20
//     },
//     header: {
//         backgroundColor: '#fff',
//         paddingTop: 30,
//         paddingBottom: 10,

//     },
//     blockContainer: {
//         display: 'flex',
//         flexDirection: 'row',
//         justifyContent: 'space-between',
//         alignItems: 'center',
//         width: "100%",
//         paddingRight: 15,
//         backgroundColor: "#f1f1f1",
//         borderWidth: 1,
//         borderColor: "#ccc",
//         borderRadius: 15,
//         marginVertical: 5
//     },
//     innerBlockContainer: {
//         display: 'flex',
//         flexDirection: 'row',
//         justifyContent: 'flex-start',
//         alignItems: 'center',
//         paddingHorizontal: 15,
//         paddingVertical: 10,
//         gap: 15,
//       borderRadius: 15,
//     },
//     headingText: {
//         fontSize: 18,
//         color: "#000",
//         fontWeight: "700"
//     },
//     bigText: {
//         fontSize: 16,
//         color: "#000",
//         fontWeight: "700"
//     },
//     mediumText: {
//         fontSize: 14,
//         color: "#000",
//         fontWeight: "700"
//     },
//     simpleText: {
//         fontSize: 14,
//         color: "#000"
//     },
//     smallText: {
//         fontSize: 12,
//         color: "#000"
//     },
//     notificationBlock: {
//       display: 'flex',
//       flexDirection: 'row',
//       justifyContent: 'space-between',
//       alignItems: 'center',
//       width: "100%",
//       backgroundColor: "#fff",
//       borderWidth: 1,
//       borderColor: "#ccc",
//       borderRadius: 15,
//       marginVertical: 5,
//       paddingRight: 15,
//   },
//     spacingBlock: {
//         marginTop: 20,
//         marginBottom: 10
//     },
//     profileImage: {
//       height: 40,
//       width: 40,
//       borderRadius: 20,
//       backgroundColor: "#888"
//     }
// });
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  StatusBar,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useDispatch, useSelector} from 'react-redux';
import {showToast} from '../../utils/error';
import {apiCall} from '../../utils/api';
import {Routes} from '../../navigators/RouteNames';
import {
  setBookReqs,
  setConnReqs,
  setNotifications,
} from '../../redux/slices/contentSlice'; 
import {RootState} from '../../redux/store';
import defaultUserImage from '../../assets/default_user.png';

export default function NotificationPage({navigation}) {
  const dispatch = useDispatch();
  const [connectionRequests, setConnectionRequests] = useState([]);
  const [followers, setFollowers] = useState([]); 
  const [bookingRequests, setBookingRequests] = useState([]);
  const [notificationList, setNotificationList] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'requests', 'comments'

  const connReqs = useSelector((state: RootState) => state.content.connReqs);
  const bookReqs = useSelector((state: RootState) => state.content.bookReqs);
  const notifications = useSelector(
    (state: RootState) => state.content.notifications,
  );
  const curUser = useSelector((state: RootState) => state.auth.user);

  useEffect(() => {
    setConnectionRequests(connReqs);
    setBookingRequests(bookReqs);
    setNotificationList(notifications);
  }, [connReqs, bookReqs, notifications]);

  useEffect(() => {
    fetchConnectionRequests();
    fetchBookingRequests();
    fetchNotifications();
    fetchFollowers();
  }, []);
 const fetchFollowers = async () => {
    try {
      const response = await apiCall(`/follow/followers`, "post",{userId:curUser._id});
      if (response.statusCode === 200) {
        setFollowers(response.data);
      }
    } catch (error) {
      showToast("Error while fetching followers");
    }
  };
  const fetchConnectionRequests = async () => {
    try {
      const response = await apiCall(
        `/connect/requested/${curUser?._id}`,
        'get',
      );
      if (response.statusCode === 200) {
        setConnectionRequests(response.data);
        dispatch(setConnReqs({connReqs: response.data}));
      }
    } catch (error) {
      showToast('Error while fetching connection requests');
    }
  };

  const fetchBookingRequests = async () => {
    try {
      const response = await apiCall(
        `/book/bookings-for-me?userId=${curUser?._id}&status=pending`,
        'get',
      );
      if (response.statusCode === 200) {
        setBookingRequests(response.data);
        dispatch(setBookReqs({bookReqs: response.data}));
      }
    } catch (error) {
      showToast('Error while fetching booking requests');
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await apiCall(
        `/notification/notifications/${curUser?._id}`,
        'get',
      );
      if (response.statusCode === 200) {
        setNotificationList(response.data);
        dispatch(setNotifications({notifications: response.data}));
      }
    } catch (error) {
      showToast('Error while fetching notifications');
    }
  };
  
  const renderFollow = (item, index) => {
    console.log("item",item);
    return (
      <TouchableOpacity key={`follow-${index}`} style={styles.notificationItem} onPress={() => {
          navigation.navigate(Routes.main.Profile, { userID: item?.follower_id?._id });
        }}>
        <View style={styles.notificationContent}>
          <Image
            source={ item?.follower_id?.profileID?.profilePic ? {uri: item?.follower_id?.profileID?.profilePic} : defaultUserImage}
            style={styles.userAvatar}
          />
          <Text style={styles.notificationText}>
            <Text style={styles.username}>{item.follower_id.username}</Text> has started following You!
          </Text>
        </View>
       
      </TouchableOpacity>
    );
  };

  const renderComment = (item, index) => {
    return (
      <TouchableOpacity key={`comment-${index}`} style={styles.notificationItem}>
        <View style={styles.notificationContent}>
          <Image
            source={
              item.commenter?.profilePic
                ? {uri: item.commenter.profilePic}
                : defaultUserImage
            }
            style={styles.userAvatar}
          />
          <View style={styles.commentTextContainer}>
            <Text style={styles.notificationText}>
              <Text style={styles.username}>{item.commenter?.username}</Text>{' '}
              added a comment on Your Post
            </Text>
            <Text style={styles.commentText}>I looks perfect.</Text>
          </View>
        </View>
        <View style={styles.singleAction}>
          <TouchableOpacity style={styles.commentButton}>
            <Text style={styles.commentButtonText}>Reply</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.moreButton}>
            <MaterialCommunityIcons
              name="dots-vertical"
              size={20}
              color="#888"
            />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };
  

  
  const renderBookingRequest = (item, index) => {
   // const profileImages = bookingRequests.slice(0, 3).map(req => req?.booking_requester?.profileID?.profilePic);
  console.log("item",item);
   return (
      <TouchableOpacity 
      onPress={() => navigation.navigate(Routes.main.BookingRequestPage)}
        key={`booking-${index}`}
        style={[styles.notificationItem, styles.highlightedItem]}>
        <View style={styles.notificationContent}>
          <MaterialCommunityIcons
            name="calendar-check"
            size={24}
            color="#4169E1"
            style={styles.iconContainer}
          />
          <View style={styles.bookingTextContainer}>
            <Text style={styles.headerText}>Booking Requests</Text>
            <Text style={styles.subText}>
              You have {bookingRequests.length} booking requests
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate(Routes.main.BookingRequestPage)}
          style={styles.chevronContainer}>
            <View style={{borderColor:'#000',borderWidth:1,borderRightWidth:3,borderBottomWidth:3 ,backgroundColor:'#7542C9',paddingHorizontal:10,borderRadius:5}}>
              <Text style={{color:'#fff'}}>{bookingRequests.length}</Text>
            </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#000" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };
  const renderConnectionRequest = (item, index) => {
   // const profileImages = bookingRequests.slice(0, 3).map(req => req?.booking_requester?.profileID?.profilePic);
  console.log("item",item);
   return (

      <TouchableOpacity
        onPress={() => navigation.navigate(Routes.main.ConnectionRequestPage)}
        key={`booking-${index}`}
        style={[styles.notificationItem, styles.highlightedItem]}>
        <View style={styles.notificationContent}>
          <MaterialCommunityIcons
            name="calendar-check"
            size={24}
            color="#4169E1"
            style={styles.iconContainer}
          />
          <View style={styles.bookingTextContainer}>
            <Text style={styles.headerText}>Connection Requests</Text>
            <Text style={styles.subText}>
              You have {connectionRequests.length} connection requests
            </Text>
          </View>
        </View>
        <View
         
          style={styles.chevronContainer}>
            <View style={{borderColor:'#000',borderWidth:1,borderRightWidth:3,borderBottomWidth:3 ,backgroundColor:'#7542C9',paddingHorizontal:10,borderRadius:5}}>
              <Text style={{color:'#fff'}}>{connectionRequests.length}</Text>
            </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#000" />
        </View>
      </TouchableOpacity>
    );
  };

  const renderNotificationItems = () => {
    const allItems = [];

    if (bookingRequests && bookingRequests.length > 0) {
      allItems.push(renderBookingRequest({}, 0));
    }
    if (connectionRequests && connectionRequests.length > 0) {
      allItems.push(renderConnectionRequest({}, -1  ));
    }

    // connectionRequests?.forEach((request, index) => {
    //   allItems.push(renderConnectionRequest(request, index));
    // });
    console.log(followers);
    followers?.forEach((follower, index) => {
    allItems.push(renderFollow(follower, index)); 
    })

    notificationList?.forEach((notification, index) => {
     // console.log("notification",notification);
      if (notification.type === 'comment') {
        allItems.push(renderComment(notification, index));
      } else if (notification.type === 'message') {
        // Render message notifications
        allItems.push(
          <View key={`message-${index}`} style={styles.notificationItem}>
            <View style={styles.notificationContent}>
              <View style={{borderTopWidth:1,borderLeftWidth:1,borderRightWidth:3,borderBottomWidth:3,borderColor:'black'}}>
              <Image
                source={
                  notification.message?.msg_sender_connectly_id?.profileID
                    ?.profilePic
                    ? {
                        uri: notification.message.msg_sender_connectly_id
                          .profileID.profilePic,    
                      }
                    : defaultUserImage   
                }
                style={styles.userAvatar}
              />
              </View>
              <View>
                <Text style={styles.notificationText}>
                  <Text style={styles.username}>
                    {
                      notification.message?.msg_sender_connectly_id?.profileID?.username.split(
                        ' ',
                      )[0]
                    }
                  </Text>{' '}
                  sent a new message!
                </Text>
                <Text style={styles.messagePreview}>
                  {notification.message?.msg_text?.length > 25
                    ? notification.message.msg_text.slice(0, 25) + '...'
                    : notification.message?.msg_text}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate(Routes.main.Chat, 
                  { 
                    conversationID: notification?.message?.msg_conversation_hash,
                    userData: notification?.message?.msg_sender_connectly_id?.profileID
                  }
                );
              }}
              style={styles.chevronContainer}>
              <MaterialCommunityIcons
                name="chevron-right"
                size={24}
                color="#888"
              />
            </TouchableOpacity>
          </View>,
        );
      }
    });

    return allItems;
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor="#fff" barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Alerts</Text>
        {/* <TouchableOpacity style={styles.optionsButton}>
          <MaterialCommunityIcons name="dots-vertical" size={24} color="#000" />
        </TouchableOpacity> */}
      </View>

      <ScrollView style={styles.scrollContainer}>
        {renderNotificationItems()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    //borderColor:'#000',
    //borderWidth:1,
    width:'100%',
    backgroundColor: '#fff',
  },
  scrollContainer: {
    flex: 1,
    paddingHorizontal: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
  },
  optionsButton: {
    padding: 4,
  },
  notificationItem: {
    flexDirection: 'column',
    paddingVertical: 12,
   // borderBottomColor: '#f0f0f0',
    borderWidth:1,
    borderRadius:10,
    marginVertical:10,
    
   
  },
  notificationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    padding:5
    // borderWidth:1,
    // borderColor:'000',
    // borderRadius:15,
  
    
  },
  userAvatar: {
    width: 40,
    height: 40,
    borderRadius: 5,
    marginRight: 12,
   
    
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e6eeff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notificationText: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  username: {
    fontWeight: '700',
    color: '#000',
  },
  commentTextContainer: {
    flex: 1,
  },
  commentText: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  messagePreview: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginLeft: 52, // Aligns with the text, after avatar
  },
  singleAction: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginLeft: 52,
  },
  acceptButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    marginRight: 8,
    borderTopWidth:1,
    borderLeftWidth:1,
    borderBottomWidth:3,
    borderRightWidth:3,
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  declineButton: {
    backgroundColor: '#fff',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#000',
    marginRight: 8,
    borderTopWidth:1,
    borderLeftWidth:1,
    borderBottomWidth:3,
    borderRightWidth:3,
  },
  declineButtonText: {
    color: '#333',
    fontSize: 12,
  },
  commentButton: {
    backgroundColor: '#ff4081',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    marginRight: 8,
  },
  commentButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  moreButton: {
    padding: 4,
  },
  chevronContainer: {
    position: 'absolute',
    right: 8,
    top: 20,
  },
  highlightedItem: {
    backgroundColor: '#FCF7F1',
    borderWidth: 1,
    borderColor: '#000',
    borderTopWidth:1,
    borderLeftWidth:1,
    borderRightWidth:3,
    borderBottomWidth:3,
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
  },
  bookingTextContainer: {
    flex: 1,
  },
  headerText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212121',
  },
  subText: {
    fontSize: 13,
    color: '#666',
  },
});
