import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Modal } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { showToast } from '../../utils/error';
import { apiCall } from '../../utils/api';
import { handleFormatDateToString } from '../../utils/functions';
import { TextInput, KeyboardAvoidingView, Platform } from "react-native";
import Dialog from "react-native-dialog";
import { Button } from "react-native-paper";
import { Dimensions } from 'react-native';
const width = Dimensions.get("screen").width;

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


export default function PlansForMe() {
  const [filterMode, setFilterMode] = useState("All");
    const [upcomingBookings, setUpcomingBookings] = useState(-1);
    const [pastBookings, setPastBookings] = useState(-1);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogData, setDialogData] = useState("");
    const [loading, setLoading] = useState(false);  
    const [otp, setOtp] = useState("");
    const [bookings, setBookings] = useState(null);
    const curUser = useSelector((state: RootState) => state.auth.user);

    

    useEffect(() => {
        if(bookings==null)
            loadBookings();
    }, [bookings, curUser]);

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

    const loadBookings = async () => {
        if(!curUser) return;
        
        const response = await apiCall(`/book/bookings-for-me?userId=${curUser?._id}&status=accepted`, "get");
        console.log("hey this ",response);
        
        if (response.statusCode === 200) {
            setBookings(response.data);
        } else {
            setBookings([]);
        }
    };
    const handleSubmit = async (e) => { 
        e.preventDefault();
        if(dialogData==null || !dialogData?.booking) {
            showToast("Something went wrong");
            return
        }
        if(otp.length<4) {
          showToast("Enter a valid OTP");
            return;
        }
        
        if(otp!=dialogData?.booking?.booking_start_otp) {
          showToast("Wrong OTP !");
            setOtp("");
            return;
        }
        try {
            setLoading(true);
            const response = await apiCall(`/book/complete-booking`,"post", {bookingId: dialogData?.booking?._id});
            if (response.statusCode === 200) {    
              showToast("Booking completed successfully!");
                setDialogOpen(false);
                loadBookings();
            }
            setLoading(false);
        } catch (err) {
            console.error(err);
            showToast("Error in completing booking");
            setLoading(false);
        }
    }
    const getHourFromSlotNumber = (time) => {
            if(!SLOT_TIME_MAP) return "";
            const hours = SLOT_TIME_MAP;
            return hours[time];
    }

    if(bookings==null)
        return (
            <View style={styles.errorContainer}><Text style={styles.ErrorText}>Loading...</Text></View>
        );
    else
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
                .map((booking) => (
                <View style={styles.blockContainer}>
                    <View >
                        <Text  style={styles.mediumText}>{booking.booking_plan.planname}</Text>
                    </View>
                    <View style={styles.innerBlockContainer}>
                        <Text style={styles.simpleText}>{booking.description}</Text>
                        <View style={{flexDirection:"column", justifyContent:"space-between"}}>
                            <View style={styles.patchContainer}>
                                <Text style={styles.smallText}>
                                    Booking Date : {handleFormatDateToString(booking.booking_date)}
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
                                    {booking.completion_status=="pending" ? "Pending" 
                                        : booking.completion_status=="completed" ? "Completed" 
                                            : "In Progress"}
                                </Text>
                            </View>
                            { booking.completion_status=="pending" && 
                            <View style={styles.bottomButtonContainer}>
                            <TouchableOpacity style={styles.saveButton} 
                                onPress={() => { 
                                    if(new Date(booking.booking_slot_date).toDateString() !== new Date().toDateString())
                                    {
                                        showToast("Booking can be started on booking slot day only");
                                    } else {
                                        setDialogOpen(true);
                                        setDialogData({
                                            type: "start",
                                            booking: booking,
                                        });
                                    }
                                }} 
                                 
                                // variant={new Date(booking.booking_slot_date).toDateString() === new Date().toDateString() ? "default" : "secondary"}>
                                ><Text style={styles.saveButtonText}>Start</Text>
                            </TouchableOpacity>
                            </View>}
                            { booking.completion_status=="completed" && 
                                <View style={styles.bottomButtonContainer}>
                                    <View  style={styles.saveButton}>
                                        <Text style={styles.saveButtonText}>Completed</Text>
                                    </View>
                                </View>
                            }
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
                <View style={styles.blockContainer}>
                    <View >
                        <Text style={styles.mediumText}>{booking?.booking_plan?.planname}</Text>
                    </View>
                    <View style={styles.innerBlockContainer}>
                    <Text style={styles.simpleText}>{booking?.description}</Text>
                        <View style={{flexDirection:"column", justifyContent:"space-between", width:"100%"}}>
                            <View style={styles.patchContainer}>
                                <Text style={styles.smallText}>
                                    Booking Date : {handleFormatDateToString(booking?.booking_date)}
                                </Text>
                                </View>
                                <View  style={styles.patchContainer}>
                                <Text  style={styles.smallText}>
                                    Booked Date : {handleFormatDateToString(booking.booking_slot_date)}
                                </Text>
                                </View>
                                <View  style={styles.patchContainer}>
                                <Text  style={styles.smallText}>
                                    Booked Slot : {getHourFromSlotNumber(booking.booking_slot)} 
                                </Text>
                            </View>
                            { booking.completion_status=="pending" && <View style={styles.patchContainer} >
                                <Text style={styles.smallText}>Lapsed</Text>
                            </View>}
                            { booking.completion_status=="completed" && <View style={styles.patchContainer} >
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

      {/* <Dialog.Container visible={dialogOpen} onBackdropPress={() => setDialogOpen(false)}>
      <Dialog.Title>{dialogData?.type === "start" ? "Start Task" : "Complete Task"}</Dialog.Title>
      
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <View style={{ marginBottom: 10 }}>
          {dialogData?.type === "start" && <Text>Enter code to initiate this booking</Text>}
          {dialogData?.type === "complete" && <Text>Enter code to mark this booking as completed!</Text>}
        </View>

        <View style={{ flexDirection: "row", justifyContent: "center" }}>
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              style={{
                width: 40,
                height: 50,
                borderWidth: 1,
                textAlign: "center",
                fontSize: 20,
                marginHorizontal: 5,
                borderRadius: 5,
              }}
              keyboardType="numeric"
              maxLength={1}
              value={digit}
              onChangeText={(text) => handleOtpChange(index, text)}
              onKeyPress={(event) => handleKeyDown(index, event)}
            />
          ))}
        </View>
      </KeyboardAvoidingView>

      <Dialog.Button label="Cancel" onPress={() => setDialogOpen(false)} />
      <Dialog.Button label={loading ? "Verifying..." : "Verify"} onPress={(e)=>handleSubmit(e)} disabled={loading} />
    </Dialog.Container> */}
    <Modal
        animationType="fade"
        transparent={true}
        visible={dialogOpen}
        onRequestClose={() => setDialogOpen(false)}
    >
        <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
            <Text style={styles.modalText}>Enter OTP</Text>
            
            <TextInput 
            inputMode='numeric'
            style={styles?.reportInput}
            placeholder="Enter OTP"
            placeholderTextColor={"#888"}
            maxLength={4}
            value={otp}
            onChangeText={(e)=>setOtp(e)}
            />
            {/* Modal Button */}

            <View style={{display: "flex", flexDirection: "row", justifyContent: "space-between", width: "100%", gap: 20}}>
            <TouchableOpacity style={styles.closeButton} onPress={() => setDialogOpen(false)}>
                <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>

            <TouchableOpacity 
                style={ loading ? styles.disabledReportButton : styles.reportButton} 
                onPress={handleSubmit}>
                <Text style={styles.reportButtonText}>{loading ? "Submitting..." : "Submit"}</Text>
            </TouchableOpacity>
            </View>
            

        </View>
        </View>
    </Modal>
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
        marginVertical: 10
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


    // 
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "center",
        alignItems: "center",
      },
      modalContent: {
        backgroundColor: "white",
        padding: 20,
        borderRadius: 10,
        width: "90%",
        alignItems: "center",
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
        alignItems: "center"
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
        alignItems: "center"
      },
      disabledReportButton: {
        flex: 1,
        marginTop: 10,
        backgroundColor: "#f4a4c1",
        padding: 10,
        borderRadius: 10,
        display: "flex",
        justifyContent: "center",
        alignItems: "center"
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
      postTextContainer: {
        position: "absolute",
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-start",
        padding: 5,
        paddingTop: 15,
        width: width * 0.325,
        bottom: 0,
        left: 0,
      },
      postText: {
        fontSize: 12,
        color: "#FFF",
        fontWeight: "600",
        marginRight: 12,
        marginLeft: 5,
      },
    connectionContainer: {
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 10,
        marginHorizontal: 30,
    },
    connectionText: { 
        fontSize: 13, 
        fontWeight: "700", 
        color: "#d81b60",
    },
});