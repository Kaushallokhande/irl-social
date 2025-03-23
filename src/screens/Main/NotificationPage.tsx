import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native'
import React, { useEffect, useState } from 'react'
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useDispatch, useSelector } from 'react-redux';
import { showToast } from '../../utils/error';
import { apiCall } from '../../utils/api';
import { Routes } from '../../navigators/RouteNames';
import { setBookReqs, setConnReqs, setNotifications } from '../../redux/slices/contentSlice';
import { RootState } from '../../redux/store';
import defaultUserImage from "../../assets/default_user.png";

export default function NotificationPage({navigation}) {
  const dispatch = useDispatch();
  const [connectionRequests, setConnectionRequests] = useState([]);
  const [bookingRequests, setBookingRequests] = useState([]);
  const [notificationList, setNotificationList] = useState([]);
  const connReqs = useSelector((state: RootState) => state.content.connReqs);
  const bookReqs = useSelector((state: RootState) => state.content.bookReqs);
  const notifications = useSelector((state: RootState) => state.content.notifications);
  const curUser = useSelector((state: RootState) => state.auth.user);

  useEffect(()=>{
    setConnectionRequests(connReqs);
    setBookingRequests(bookReqs);
    setNotificationList(notifications);
  },[connReqs, bookReqs, notifications]);
  
  useEffect(()=>{
    setConnectionRequests(connReqs);
    setBookingRequests(bookReqs);
    setNotificationList(notifications);
    fetchConnectionRequests();
    fetchBookingRequests();
    fetchNotifications();
  },[]);

  const fetchConnectionRequests = async () => {
    try {
      const response = await apiCall(`/connect/requested/${curUser?._id}`,"get");
      if(response.statusCode === 200) {
        setConnectionRequests(response.data);
        dispatch(setConnReqs({ connReqs: response.data }));
      }
    } catch (error) {
      showToast("Error while fetching connection requests");
    }
  };

  const fetchBookingRequests = async () => {
    try {
      const response = await apiCall(`/book/bookings-for-me?userId=${curUser?._id}&status=pending`, "get");
      if(response.statusCode === 200) {
        setBookingRequests(response.data);
        dispatch(setBookReqs({ bookReqs: response.data }));
      }
    } catch (error) {
      showToast("Error while fetching booking requests");
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await apiCall(`/notification/notifications/${curUser?._id}`,"get");
      if(response.statusCode === 200) {
        setNotificationList(response.data);
        dispatch(setNotifications({ notifications: response.data }));
      }
    } catch (error) {
      showToast("Error while fetching notifications");
    }
  };

  return (
    <ScrollView style={styles.container}>
      
      {/* Requests Header */}
      <View style={styles.header}>
        <Text style={styles.headingText}>Requests</Text>
      </View>

      {/* Booking Request Button */}
      <TouchableOpacity 
        onPress={()=>navigation.navigate(Routes.main.BookingRequestPage)}
        style={styles.blockContainer}>
        <View style={styles.innerBlockContainer}>
            <MaterialCommunityIcons name="calendar" size={24} color="#000" />
            <View>
              <Text style={styles.bigText}>Booking Requests</Text>
              <Text style={styles.smallText}>You have {bookingRequests ? bookingRequests?.length : "0"} booking requests</Text>
            </View>
            
        </View>
        <MaterialCommunityIcons name="send" size={24} color="#888" />
      </TouchableOpacity>
      
      {/* Connection Request Button */}
      <TouchableOpacity 
        onPress={()=>navigation.navigate(Routes.main.ConnectionRequestPage)}
        style={styles.blockContainer}>
        <View style={styles.innerBlockContainer}>
            <MaterialCommunityIcons name="human-greeting-variant" size={24} color="#000" />
            <View>
              <Text style={styles.bigText}>Connection Requests</Text>
              <Text style={styles.smallText}>You have {connectionRequests ? connectionRequests?.length : "0"} connection requests</Text>
            </View>
        </View>
        <MaterialCommunityIcons name="send" size={24} color="#888" />
      </TouchableOpacity>

      {/* Notification Header */}
      <View style={styles.header}>
        <Text style={styles.headingText}>Notifications</Text>
      </View>

      {/* Notification List */}
      { notificationList && notificationList?.length > 0 && 
        notificationList.map((notification, index) => (
          <View key={index} style={styles.notificationBlock}>
            { notification?.type=="message" &&  
              <TouchableOpacity 
                onPress={() => {
                  navigation.navigate(Routes.main.Chat, {
                    profileID: notification?.message?.msg_sender_connectly_id?.profileID?._id,
                    conversationID: notification?.message?.msg_conversation_hash
                  });
                }}
                style={styles.innerBlockContainer}>
                { notification?.message?.msg_sender_connectly_id?.profileID?.profilePic
                  ? <Image source={{ uri: notification?.message?.msg_sender_connectly_id?.profileID?.profilePic }} style={styles.profileImage} />
                  : <Image source={defaultUserImage} style={styles.profileImage} />
                }
                <View>
                  <Text style={styles.mediumText}>
                    {notification?.message?.msg_sender_connectly_id?.profileID?.username.split(" ")[0]} sent a new message !
                  </Text>
                  <Text style={styles.smallText}>
                    {notification?.message?.msg_text?.length > 25 ? notification?.message?.msg_text.slice(0, 25)+"..." : notification?.message?.msg_text}
                  </Text>
                </View>
              </TouchableOpacity>
            }
            <MaterialCommunityIcons name="chevron-right" size={24} color="#888" />
          </View>
      ))}
    </ScrollView>
  )
}



const styles= StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        gap: 20,
        paddingHorizontal: 20
    },
    header: {
        backgroundColor: '#fff',
        paddingTop: 30,
        paddingBottom: 10,

    },
    blockContainer: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: "100%",
        paddingRight: 15,
        backgroundColor: "#f1f1f1", 
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 15,
        marginVertical: 5
    },
    innerBlockContainer: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 10,
        gap: 15,
      borderRadius: 15,
    },
    headingText: {
        fontSize: 18,
        color: "#000",
        fontWeight: "700"
    },
    bigText: {
        fontSize: 16,
        color: "#000",
        fontWeight: "700"
    },
    mediumText: {
        fontSize: 14,
        color: "#000",
        fontWeight: "700"
    },
    simpleText: {
        fontSize: 14,
        color: "#000"
    },
    smallText: {
        fontSize: 12,
        color: "#000"
    },
    notificationBlock: {
      display: 'flex',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      width: "100%",
      backgroundColor: "#fff", 
      borderWidth: 1,
      borderColor: "#ccc",
      borderRadius: 15,
      marginVertical: 5,
      paddingRight: 15,
  },
    spacingBlock: {
        marginTop: 20,
        marginBottom: 10
    },
    profileImage: {
      height: 40,
      width: 40,
      borderRadius: 20,
      backgroundColor: "#888"
    }
});