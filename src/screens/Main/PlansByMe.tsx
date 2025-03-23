import { View, Text, Button, StyleSheet, Touchable, TouchableOpacity, ScrollView } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { apiCall } from '../../utils/api';
import { showToast } from '../../utils/error';
import { handleFormatDateToString } from '../../utils/functions';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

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

export default function PlansByMe() {
    const [filterMode, setFilterMode] = useState("All");
    const [upcomingBookings, setUpcomingBookings] = useState(-1);
    const [pastBookings, setPastBookings] = useState(-1);
    const curUser = useSelector((state: RootState) => state.auth.user);
    const [bookings, setBookings] = useState<any>(null);
    const [otpVisible, setOtpVisible] = useState(-1);

    useEffect(() => {
        if(bookings==null)
            loadBookings();
    }, [bookings, curUser]);

    const loadBookings = async () => {
        if(!curUser) return;
        const response = await apiCall(`/book/bookings-by-me?userId=${curUser?._id}`, "get");
        if (response.statusCode === 200) {
            setBookings(response.data);
        } else {
            setBookings([]);
        }
    };

    const deleteBooking = async (id) => {
        try {
            const response = await apiCall(`/book/${id}`, "delete");
            if (response.statusCode === 200) {
                loadBookings();
            } 
        } catch (err) {
            console.error(err)
        }
    };

    const getHourFromSlotNumber = (time) => {
        if(!SLOT_TIME_MAP) return "";
        const hours = SLOT_TIME_MAP;
        return hours[time];
    }

    const handleSetOtpVisible = async (date, id) => {
        const today = new Date();
        if(new Date(date).toDateString() === today.toDateString()) {
            setOtpVisible(id);
        }
    };
    const handleOtpToast = async () => {
        showToast("OTP available only on date of booking slot");
    };

    useEffect(()=>{
        if(!bookings) return;
        const countUpcomingBookings = (bookings) => {
            return bookings.filter((booking) => {
                const bookingDate = new Date(booking?.booking_slot_date).toISOString().split("T")[0];
                const todayDate = new Date().toISOString().split("T")[0];
                return bookingDate >= todayDate;
            }).length;
        };
        const countPastBookings = (bookings) => {
            return bookings.filter((booking) => {
                const bookingDate = new Date(booking?.booking_slot_date).toISOString().split("T")[0];
                const todayDate = new Date().toISOString().split("T")[0];
                return bookingDate < todayDate;
            }).length;
        };
        setUpcomingBookings(countUpcomingBookings(bookings));
        setPastBookings(countPastBookings(bookings));
    },[bookings]);

    if(bookings==null)
    return (
        <View style={styles.errorContainer}><Text style={styles.ErrorText}>Loading...</Text></View>
    );
    return (
      <ScrollView style={styles.container}>

        {(filterMode=="All" || filterMode=="Upcoming") && 
        <View style={styles.spacingBlock}>
            <Text  style={styles.mediumText}>Upcoming Bookings</Text>
        </View>
        }
        <View >
            { (filterMode=="All" || filterMode=="Upcoming") && bookings
                .filter((booking) => {
                    const bookingDate = new Date(booking?.booking_slot_date).toISOString().split("T")[0];
                    const todayDate = new Date().toISOString().split("T")[0];
                    return bookingDate >= todayDate;
                })
                .map((booking, id) => (
                <View style={styles.blockContainer}>
                    <View >
                        <Text style={styles.mediumText}>{booking.booking_plan.planname} by {booking.booking_reciever.fullName}</Text>
                    </View>
                    <View style={styles.innerBlockContainer}>
                    <Text style={styles.simpleText}>{booking.description}</Text>
                        <View style={{flexDirection:"column", justifyContent:"space-between"}}>
                            <View style={styles.patchContainer}>
                                <Text style={styles.smallText}>
                                    Date of Booking : {handleFormatDateToString(booking.booking_date)}
                                </Text>
                                </View>
                                <View style={styles.patchContainer}>
                                <Text style={styles.smallText}>
                                    Booked Date : {handleFormatDateToString(booking.booking_slot_date)}
                                </Text>
                                </View>
                                <View style={styles.patchContainer}>
                                <Text style={styles.smallText}>
                                    Booked Slot : {getHourFromSlotNumber(booking.booking_slot)} 
                                </Text>
                                </View>
                                <View style={styles.patchContainer}>
                                <Text style={styles.smallText}>
                                    {booking.completion_status=="pending" ? "Booking Pending" 
                                        : booking.completion_status=="completed" ? "Booking Completed" 
                                            : "Booking In Progress"}
                                </Text>
                                </View>
                                <View style={styles.patchContainer}>
                                <Text style={styles.smallText}>
                                    {booking.booking_status=="pending" ? "Request Pending" 
                                        : booking.booking_status=="accepted" ? "Request Accepted" 
                                            : "Request Rejected"}
                                </Text>
                            </View>
                            { booking.completion_status!="completed" && 
                            <View style={styles.bottomButtonContainer}>
                                { otpVisible==id && 
                                  new Date(booking.booking_slot_date).toDateString() === new Date().toDateString() &&
                                <View style={styles.cancelButton}>
                                    <Text style={styles.mediumText}>OTP : {booking.booking_start_otp}</Text>
                                </View>}
                                { otpVisible!=id && 
                                  new Date(booking.booking_slot_date).toDateString() === new Date().toDateString() &&
                                <TouchableOpacity 
                                    style={styles.saveButton}
                                    onPress={()=>handleSetOtpVisible(booking.booking_slot_date, id)}
                                     >
                                    <Text style={styles.saveButtonText}>Generate OTP</Text>
                                </TouchableOpacity>}
                                { new Date(booking.booking_slot_date).toDateString() !== new Date().toDateString() &&
                                <TouchableOpacity 
                                    style={styles.saveButton}
                                    onPress={handleOtpToast}
                                     >
                                    <Text style={styles.saveButtonText}>Generate OTP</Text>
                                </TouchableOpacity>}
                                <View>
                                    <TouchableOpacity 
                                        style={styles.saveButton}
                                        onPress={()=>deleteBooking(booking._id)}>
                                        <MaterialCommunityIcons name="trash-can" size={24} color="#FFF" />
                                    </TouchableOpacity>
                                </View>
                                
                            </View>
                            }
                            { booking.completion_status=="completed" && <View  >
                                <Text style={styles.mediumText}>Completed</Text>
                            </View>}
                        </View>
                    </View>
                </View>
            ))}
        </View>
        {upcomingBookings==0 && 
            <View style={styles.errorBlockContainer}>
                <Text style={styles.mediumText}>No Upcoming Bookings</Text>
            </View>
        }
        
        { (filterMode=="All" || filterMode=="Past") && 
        <View style={styles.spacingBlock}>
            <Text  style={styles.mediumText}>Past Bookings</Text>
        </View>
            
        }
        <View >
            { (filterMode=="All" || filterMode=="Past") && bookings
                .filter((booking) => {
                    const bookingDate = new Date(booking?.booking_slot_date).toISOString().split("T")[0];
                    const todayDate = new Date().toISOString().split("T")[0];
                    return bookingDate < todayDate;
                })
                .map((booking) => (
                <View  style={styles.blockContainer}>
                    <View >
                        <Text style={styles.mediumText}>{booking.booking_plan.planname} by {booking.booking_reciever.fullName}</Text>
                    </View>
                    <View style={styles.innerBlockContainer}>
                    <Text style={styles.simpleText}>{booking.description}</Text>
                        <View  style={{flexDirection:"column", justifyContent:"space-between", width:"100%"}}>
                            <View  style={styles.patchContainer}>
                                    
                                <Text style={styles.smallText}>
                                    Booking Date : {handleFormatDateToString(booking.booking_date)}
                                </Text>
                                </View>
                                <View  style={styles.patchContainer}>
                                <Text style={styles.smallText}>
                                    Booked Date : {handleFormatDateToString(booking.booking_slot_date)}
                                </Text>
                                </View>
                                <View  style={styles.patchContainer}>
                                <Text style={styles.smallText}>
                                    Booked Slot : {getHourFromSlotNumber(booking.booking_slot)} 
                                </Text>
                            </View>
                            { booking.completion_status=="pending" && <View style={styles.patchContainer} >
                                <Text style={styles.smallText}>Lapsed</Text>
                            </View>}
                            { booking.completion_status=="completed" && <View  style={styles.patchContainer}>
                                <Text style={styles.smallText}>Completed</Text>
                            </View>}
                        </View>
                    </View>
                </View>
            ))}
        </View>
        { pastBookings==0 && 
            <View style={styles.errorBlockContainer}>
                <Text style={styles.mediumText}>No Past Bookings</Text>
            </View>
        }       
        <View style={styles.spacingBlock}></View>
      </ScrollView>
    )
}


const styles= StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        gap: 20,
        padding: 20
    },
    blockContainer: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        width: "100%",
        padding: 20,
        backgroundColor: "#f1f1f1", 
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 15,
        gap: 10,
        marginVertical: 10,
    },
    innerBlockContainer: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        width: "100%",
        gap: 10,
    },
    bigText: {
        fontSize: 19,
        color: "#000",
        fontWeight: "700"
    },
    mediumText: {
        fontSize: 17,
        color: "#000",
        fontWeight: "700"
    },
    simpleText: {
        fontSize: 15,
        color: "#000"
    },
    smallText: {
        fontSize: 12,
        color: "#000"
    },
    bottomButtonContainer: {
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-around",
        width: "100%",
        gap: 10,
    },
    cancelButton: {
        flex: 1,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        marginVertical: 5,
        height: 45,
        backgroundColor: '#FFF',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: "#ccc",
        paddingVertical: 10,
        paddingHorizontal: 10,
        color: '#FFF',
    },
    saveButton: {
        flex: 1,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        marginVertical: 5,
        height: 45,
        backgroundColor: '#D81B60',
        borderRadius: 15,
        paddingVertical: 10,
        paddingHorizontal: 10,
        color: '#FFF',
    },
    saveButtonText: {
        fontSize: 16,
        color: '#FFF',
    },
    patchContainer: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: 24,
        paddingHorizontal: 10,
        paddingVertical: 1,
        marginVertical: 5,
        backgroundColor: "#ccc",
        borderRadius: 15,
    },
    errorBlockContainer: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        width: "100%",
        padding: 20,
        backgroundColor: "#f1f1f1", 
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 15,
        gap: 10
    },
    spacingBlock: {
        marginTop: 20,
        marginBottom: 10
    },
    errorContainer: {
        display: "flex",
        flex: 1,
        justifyContent: "center",
        alignItems: "center"
    },
    ErrorText: {
        color: '#888',
        fontSize: 14,
        fontWeight: 'bold',
    },
});