import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { showToast } from '../../utils/error';
import { apiCall } from '../../utils/api';
import { handleFormatDateToString } from '../../utils/functions';
import { TextInput, KeyboardAvoidingView, Platform } from "react-native";
import Dialog from "react-native-dialog";
import { Button } from "react-native-paper";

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
    const [otp, setOtp] = useState(["", "", "", ""])
    const curUser = useSelector((state: RootState) => state.auth.user);

    const handleOtpChange = (index, value) => {
        if (value.length > 1) return // Prevent multiple digits

        const newOtp = [...otp]
        newOtp[index] = value

        // Auto-focus next input
        if (value && index < 4) {
        const nextInput = document.querySelector(`input[name="otp-${index + 1}"]`)
        if (nextInput) nextInput.focus()
        }

        setOtp(newOtp)
    }
    const handleKeyDown = (index, e) => {
        // Handle backspace
        if (e.key === "Backspace" && !otp[index] && index > 0) {
        const prevInput = document.querySelector(`input[name="otp-${index - 1}"]`)
        if (prevInput) prevInput.focus()
        }
    }
    const handleSubmit = async (e) => { 
        e.preventDefault();
        if(dialogData==null || !dialogData?.booking) {
            showToast("Something went wrong");
            return
        }
        if(otp.join("").length<4) {
          showToast("Enter a valid OTP");
            return;
        }
        
        if(otp.join("")!=dialogData?.booking?.booking_start_otp) {
          showToast("Wrong OTP !");
            setOtp(["", "", "", ""]);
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


    const [bookings, setBookings] = useState(null);

    useEffect(() => {
        if(bookings==null)
            loadBookings();
    }, [bookings, curUser]);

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

    useEffect(()=>{
        if(!bookings) return;
        const countUpcomingBookings = (bookings) => {
            return bookings.filter((booking) => new Date(booking.booking_slot_date) >= new Date()).length;
        };
        const countPastBookings = (bookings) => {
            return bookings.filter((booking) => new Date(booking.booking_slot_date) < new Date()).length;
        };
        setUpcomingBookings(countUpcomingBookings(bookings));
        setPastBookings(countPastBookings(bookings));
    },[bookings]);

    const getHourFromSlotNumber = (time) => {
            if(!SLOT_TIME_MAP) return "";
            const hours = SLOT_TIME_MAP;
            return hours[time];
        }

    if(bookings==null)
    return (
        <View >
            <View >
                <Text >Loading</Text>
            </View>
        </View>  
    );
    else
    return (
      <ScrollView style={styles.container}>
        {/* <View >
            <Text >Bookings For Me</Text>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon" >
                        <FilterIcon  />
                        <Text>{filterMode}</Text>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setFilterMode("All")}
                    >All</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setFilterMode("Upcoming")}
                    >Upcoming</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setFilterMode("Past")}
                    >Past</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </View> */}

        {(filterMode=="All" || filterMode=="Upcoming") && 
          <View style={styles.spacingBlock}>
              <Text  style={styles.mediumText}>Upcoming Bookings</Text>
          </View>
        }
        <View >
            { (filterMode=="All" || filterMode=="Upcoming") && bookings
                .filter((booking) => new Date(booking.booking_slot_date) >= new Date())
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
                            </TouchableOpacity></View>}
                            { booking.completion_status=="completed" && <View  style={styles.saveButton}>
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
                .filter((booking) => new Date(booking.booking_slot_date) < new Date())
                .map((booking) => (
                <View style={styles.blockContainer}>
                    <View >
                        <Text style={styles.mediumText}>{booking.booking_plan.planname}</Text>
                    </View>
                    <View style={styles.innerBlockContainer}>
                    <Text style={styles.simpleText}>{booking.description}</Text>
                        <View style={{flexDirection:"column", justifyContent:"space-between", width:"100%"}}>
                            <View style={styles.patchContainer}>
                                <Text style={styles.smallText}>
                                    Booking Date : {handleFormatDateToString(booking.booking_date)}
                                </Text>
                                </View>
                                <View  style={styles.patchContainer}>
                                <Text >
                                    Booked Date : {handleFormatDateToString(booking.booking_slot_date)}
                                </Text>
                                </View>
                                <View  style={styles.patchContainer}>
                                <Text >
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

        {/* <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent >
            <DialogHeader>
                <DialogTitle>{dialogData.type=="start" ? "Start Task" : "Complete Task"}</DialogTitle>
            </DialogHeader>

            <View >
                { dialogData.type=="start" && <Text >Enter code to initiate this booking</Text>}
                { dialogData.type=="complete" && <Text >Enter code to mark this booking as completed !</Text>}
                <View >
                    {otp.map((digit, index) => (
                        <Input
                            key={index}
                            type="text"
                            inputMode="numeric"
                            name={`otp-${index}`}
                            pattern="[0-9]*"
                            maxLength={1}
                            
                            value={digit}
                            onChange={(e) => handleOtpChange(index, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(index, e)}
                        />
                    ))}
                </View>
                
            </View>

            <DialogFooter>
                <Button variant="outline" type="button" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button type="submit" onClick={handleSubmit} disabled={loading}>{loading ? "Verifying..." : "Verify"}</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>  */}
      <Dialog.Container visible={dialogOpen} onBackdropPress={() => setDialogOpen(false)}>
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
    </Dialog.Container>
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
    }
});