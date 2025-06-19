import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useRoute } from '@react-navigation/native'
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { handleFormatDateToString } from '../../utils/functions';
import { apiCall } from '../../utils/api';
import { setBookReqs, setConnReqs, setNotifications } from '../../redux/slices/contentSlice';
import { showToast } from '../../utils/error';
import defaultUserImage from "../../assets/default_user.png";
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {SLOT_TIME_OBJ_ARRAY} from '../../utils/slotUtils';

const SLOT_TIME_MAP = {
    1 :  "12:00 AM - 01:00 AM",
    2 :  "01:00 AM - 02:00 AM",
    3 :  "02:00 AM - 03:00 AM",
    4 :  "03:00 AM - 04:00 AM",
    5 :  "04:00 AM - 05:00 AM",
    6 :  "05:00 AM - 06:00 AM",
    7 :  "06:00 AM - 07:00 AM",
    8 :  "07:00 AM - 08:00 AM",
    9 :  "08:00 AM - 09:00 AM",
    10 :  "09:00 AM - 10:00 AM",
    11 :  "10:00 AM - 11:00 AM",
    12 :  "11:00 AM - 12:00 PM",
    13 :  "12:00 PM - 01:00 PM",
    14 :  "01:00 PM - 02:00 PM",
    15 :  "02:00 PM - 03:00 PM",
    16 :  "03:00 PM - 04:00 PM",
    17 :  "04:00 PM - 05:00 PM",
    18 :  "05:00 PM - 06:00 PM",
    19 :  "06:00 PM - 07:00 PM",
    20 :  "07:00 PM - 08:00 PM",
    21 :  "08:00 PM - 09:00 PM",
    22 :  "09:00 PM - 10:00 PM",
    23 :  "10:00 PM - 11:00 PM",
    24 :  "11:00 PM - 12:00 AM",
  }

export default function BookingRequestPage({ navigation }: any) {
    const dispatch = useDispatch();
    const route = useRoute();
    const displayType = "Booking";
    const bookReqs = useSelector((state: RootState) => state.content.bookReqs);
    const curUser = useSelector((state: RootState) => state.auth.user);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchBookingRequests();
    },[]);


    const getHourFromSlotNumber = (time) => {
        if(!SLOT_TIME_MAP) return "";
        const hours = SLOT_TIME_MAP;
        return hours[time];
    }

    const handleAccept = async (id) => {
        if(loading) return;
        setLoading(true);
        try {
            
            const response = await apiCall(`/book/update-status`, "post", {
                id: id, 
                status: "accepted"
            });
            console.log(response);
            
            if (response.statusCode === 200) {
                showToast("Accepted booking request!")
                fetchBookingRequests();
            }
            setLoading(false);
        } catch (err) {
            console.error(err);
            showToast("Error accepting booking request");
            setLoading(false);
        }
    }

    const handleReject = async (id) => {
        if(loading) return;
        setLoading(true);
        try {
            
            const response = await apiCall(`/book/update-status`, "post", {
                id: id, 
                status: "rejected"
            });
            console.log(response);
            
            if (response.statusCode === 200) {
                showToast("Rejected booking request!")
                fetchBookingRequests();
            }
            
        setLoading(false);
        } catch (err) {
            console.error(err);
            showToast("Error accepting booking request");
            
        setLoading(false);
        }
    }

    const fetchBookingRequests = async () => {
        try {
          const response = await apiCall(`/book/bookings-for-me?userId=${curUser?._id}&status=pending`, "get");
          if(response.statusCode === 200) {
            dispatch(setBookReqs({ bookReqs: response.data }));
          }
        } catch (error) {
          showToast("Error while fetching booking requests");
        }
    };
    
    return (
        <ScrollView style={styles.container}>
            {/* Header */}
            {/* <View style={styles.header}>
                <Text style={styles.headingText}>{displayType} Requests</Text>
            </View> */}
            <View style={{flexDirection: 'row',alignItems: 'center',
    justifyContent: 'space-between',}}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={30} color="#000" />
        </TouchableOpacity>
        <View style={styles.header}>
          <Text style={styles.headingText}>Booking Requests</Text>
        </View>
      </View>

            {/* Requests List */}
            { bookReqs && bookReqs.length > 0 &&
                bookReqs.map((req: any, index: number) => (
                    <View key={index} style={styles.blockContainer}>
                        <View style={styles.innerBlockContainer}>
                            { req?.booking_requester?.profileID?.profilePic
                                ? <Image source={{ uri: req?.booking_requester?.profileID?.profilePic }} style={styles.profileImage} />
                                : <Image source={defaultUserImage} style={styles.profileImage} />
                            }
                            <View>
                                <Text style={styles.bigText}>{req?.booking_requester?.fullName}</Text>
                                <Text style={styles.smallText}>{req?.booking_requester?.email}</Text>    
                            </View>
                        </View>
                        <View style={styles.innerTextBlockContainer}>
                            <Text style={styles.bigText}>{req?.booking_plan?.planname}</Text>
                        </View>
                        <View style={styles.innerTextBlockContainer}>
                            <Text style={styles.smallText}>{req?.booking_plan?.description}</Text>
                        </View>
                        <View style={styles.innerTextBlockContainer}>
                            <Text style={styles.simpleText}>Booking on</Text>
                            <Text style={styles.specialText}>{handleFormatDateToString(req?.booking_slot_date)}</Text>
                            <Text style={styles.simpleText}>at</Text>
                            <Text style={styles.specialText}>{getHourFromSlotNumber(req?.booking_slot[0])}</Text>
                        </View>
                        <View style={styles.buttonContainer}>
                            <TouchableOpacity 
                                onPress={() => {handleReject(req?._id)}} 
                                    style={styles.simpleButton}>
                                <Text style={styles.simpleButtonText}>Decline</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                onPress={() => {handleAccept(req?._id)}} 
                                    style={styles.specialButton}>
                                <Text style={styles.specialButtonText}>Accept</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ))
            }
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
        paddingTop: 20,
        paddingBottom: 20,

    },
    blockContainer: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        width: "100%",
        padding: 10,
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
        paddingBottom: 15,
        gap: 15,
        borderRadius: 15,
    },
    innerTextBlockContainer: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingBottom: 7,
        paddingRight:8,
        gap: 5,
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
        fontSize: 12,
        color: "#000",
        fontWeight: "700"

    },
    smallText: {
        fontSize: 12,
        color: "#000"
    },
    specialText: {
        fontSize: 12,
        color: "#000",
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 7,
        paddingHorizontal: 8,
        paddingVertical: 2
    },
    buttonContainer: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingTop: 8,
        gap: 5,
        borderRadius: 15,
    },
    specialButton: {
        flex: 1,
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "#1C9E5E", 
        borderRadius: 15,
        paddingVertical: 5,
        paddingHorizontal: 15,
  },
  specialButtonText: {
      fontSize: 15,
      color: "#FFF",
      fontWeight: "600",
      borderRadius: 7,
      paddingHorizontal: 8,
      paddingVertical: 2
  },
    simpleButton: {
        flex: 1,
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "#FFF", 
        borderWidth: 1,
        borderColor: "#CCC",
        borderRadius: 15,
        paddingVertical: 5,
        paddingHorizontal: 15,
  },
  simpleButtonText: {
      fontSize: 15,
      color: "#888",
      fontWeight: "600",
      borderRadius: 7,
      paddingHorizontal: 8,
      paddingVertical: 2
  },
    spacingBlock: {
        marginTop: 20,
        marginBottom: 10
    },
    profileImage: {
      height: 40,
      width: 40,
      borderRadius: 20,
      backgroundColor: "#ccc"
    }
});