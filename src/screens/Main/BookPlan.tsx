import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet } from 'react-native'
import React, { useState } from 'react'
import { useRoute } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '../../utils/error';
import DatePicker from "react-native-date-picker";
import { apiCall } from '../../utils/api';

const SLOT_TIME_OBJ_ARRAY = [
    {
        slot: 1,
        slot_text: "12:00 AM - 1:00 AM"
    },
    {
        slot: 2,
        slot_text: "1:00 AM - 2:00 AM"
    },
    {
        slot: 3,
        slot_text: "2:00 AM - 3:00 AM"
    },
    {
        slot: 4,
        slot_text: "3:00 AM - 4:00 AM"
    },
    {
        slot: 5,
        slot_text: "4:00 AM - 5:00 AM"
    },
    {
        slot: 6,
        slot_text: "5:00 AM - 6:00 AM"
    },
    {
        slot: 7,
        slot_text: "6:00 AM - 7:00 AM"
    },
    {
        slot: 8,
        slot_text: "7:00 AM - 8:00 AM"
    },
    {
        slot: 9,
        slot_text: "8:00 AM - 9:00 AM"
    },
    {
        slot: 10,
        slot_text: "9:00 AM - 10:00 AM"
    },
    {
        slot: 11,
        slot_text: "10:00 AM - 11:00 AM"
    },
    {
        slot: 12,
        slot_text: "11:00 AM - 12:00 PM"
    },
    {
        slot: 13,
        slot_text: "12:00 PM - 1:00 PM"
    },
    {
        slot: 14,
        slot_text: "1:00 PM - 2:00 PM"
    },
    {
        slot: 15,
        slot_text: "2:00 PM - 3:00 PM"
    },
    {
        slot: 16,
        slot_text: "3:00 PM - 4:00 PM"
    },
    {
        slot: 17,
        slot_text: "4:00 PM - 5:00 PM"
    },
    {
        slot: 18,
        slot_text: "5:00 PM - 6:00 PM"
    },
    {
        slot: 19,
        slot_text: "6:00 PM - 7:00 PM"
    },
    {
        slot: 20,
        slot_text: "7:00 PM - 8:00 PM"
    },
    {
        slot: 21,
        slot_text: "8:00 PM - 9:00 PM"
    },
    {
        slot: 22,
        slot_text: "9:00 PM - 10:00 PM"
    },
    {
        slot: 23,
        slot_text: "10:00 PM - 11:00 PM"
    },
    {
        slot: 24,
        slot_text: "11:00 PM - 12:00 AM"
    }
];

export default function BookPlan({navigation}) {
    const route = useRoute();
    const plan = route?.params?.plan || null;
    const curUser = useSelector((state: RootState) => state.auth.user);
    const [description, setDescription] = useState(''); 
    const [bookedDate, setBookedDate] = useState<any>(null); 
    const [bookedSlot, setBookedSlot] = useState<any>(null); 
    const [open, setOpen] = useState(false);
    const allowedDays = plan?.availableDays || [];

    const isAllowedDay = (selectedDate) => {
        selectedDate = new Date(selectedDate);
        const getDayName = (dayNumber) => {
            const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
            return days[dayNumber] || "Invalid day";
        };
        return allowedDays.includes(getDayName(selectedDate.getDay()));
    };
    
    const handleSubmitButtonClicked = async () => {
        if(!bookedDate || !bookedSlot || !description) {
            showToast("Please fill all the fields");
            return;
        }
        const data = {
            booking_plan: plan?._id,
            description: description,
            booking_date: new Date(),
            booking_slot: bookedSlot,
            booking_requester: curUser?._id,
            booking_reciever: plan?.userID,
            booking_slot_date: bookedDate,
        };
        try {
        const response = await apiCall("/book/", "post", data);
            if(response.statusCode == 201) {
                showToast("Booking request sent successfully");
                navigation.goBack();
            } else { 
                showToast("Cannot send booking request");
            }
        } catch (error) {
            showToast("Error while sending booking request");
        }
        
    };

    if(!plan) return null;
    else
    if(!SLOT_TIME_OBJ_ARRAY || SLOT_TIME_OBJ_ARRAY.length==0)
        return null;
    return (
        <ScrollView style={styles.container}>
            
            {/* TOP BAR */}
            <View style={styles.header}>
                <Text style={{ fontSize: 20, fontWeight: "700", color: "#000" }}>
                    Book Plan
                </Text>
            </View>

            <View style={styles.inputFieldsContainer}>
                
                {/* NAME FIELD */}
                <Text style={styles.inputFieldLabel}>Description</Text>
                <TextInput 
                    style={styles?.inputField}
                    placeholder="Describe your booking requirements..."
                    placeholderTextColor={"#888"}
                    value={description}
                    onChangeText={(e)=>setDescription(e)}
                    multiline={true}
                    maxLength={500}
                    numberOfLines={4}
                />

                {/* AVAILABLE DAYS FIELD */}
                <Text style={styles.inputFieldLabel}>Select Date</Text>
                <TouchableOpacity 
                    style={styles.dateSelectButton}
                    onPress={()=>{setOpen(true)}}>
                    <Text style={styles.simpleText}> 
                        {bookedDate ? bookedDate.toLocaleDateString() : "Select Date"}
                    </Text>
                </TouchableOpacity>
                <DatePicker
                    modal
                    open={open}
                    date={bookedDate || new Date()}
                    mode="date"
                    minimumDate={new Date()}
                    onConfirm={(selectedDate) => {
                    if (isAllowedDay(selectedDate)) {
                        setBookedDate(selectedDate);
                    } else {
                        alert("Only specific weekdays are allowed!");
                    }
                    setOpen(false);
                    }}
                    onCancel={() => setOpen(false)}
                />
                <View>
                    <Text style={styles.simpleText}>Available Days: {plan?.availableDays.join(", ")}</Text>
                </View>


                {/* TIME SLOT SELECTION SECTION */}
                <Text style={styles.inputFieldLabel}>Select Slot</Text>
                <View style={styles.daysListContainer} >
                    { SLOT_TIME_OBJ_ARRAY.map((slot, index)=>(
                        (plan?.timeSlots.includes(slot.slot)) &&
                        <TouchableOpacity 
                            key={index} style={styles.daysList} 
                            onPress={()=>setBookedSlot(slot.slot)}>
                                { bookedSlot==slot.slot && <MaterialCommunityIcons 
                                name="checkbox-marked-circle" 
                                size={18} color="#D81B60" 
                            />}
                            { bookedSlot!=slot.slot && <MaterialCommunityIcons 
                                name="checkbox-blank-circle-outline" 
                                size={18} color="#D81B60" 
                            />}
                            <Text style={styles.simpleText}>{slot.slot_text}</Text>
                        </TouchableOpacity>
                    )) }
                </View>

                {/* BOTTOM BUTTONS */}
                <View style={styles.bottomButtonContainer}>
                    <TouchableOpacity 
                        onPress={()=> {
                            navigation.goBack(null);
                        }}
                        style={styles.cancelButton}>
                        <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        onPress={handleSubmitButtonClicked}
                        style={styles.saveButton}>
                        <Text style={styles.saveButtonText}>
                            Book
                        </Text>
                    </TouchableOpacity>
                </View>

            </View>

        </ScrollView>
    )
}


const styles= StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        gap: 20,
        paddingVertical: 20
    },
    header: {
        display: 'flex',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        width: "100%",
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    inputFieldsContainer: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        width: "100%",
        paddingHorizontal: 20
    },
    inputFieldLabel: {
        fontSize: 15,
        marginTop: 13,
        fontWeight: "600",
        color: "#000"
    },
    inputField: {
        display: "flex",
        flexDirection: "row",
        justifyContent: "flex-start",
        alignContent: "flex-start",
        verticalAlign: "top",
        width: "100%",
        marginHorizontal: "auto",
        marginVertical: 5,
        maxHeight: 120,
        backgroundColor: '#FFF',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: "#ccc",
        paddingVertical: 15,
        paddingHorizontal: 10,
        paddingLeft: 20,
        fontSize: 14,
        color: '#000',
        
    },
    simpleText: {
        fontSize: 16,
        color: "#000"
    },
    daysListContainer: {
        marginBottom: 0,
    },
    daysList: {
        display: "flex",
        justifyContent: "flex-start",
        alignItems: "center",
        flexDirection: "row",
        gap: 10,
        marginVertical: 8,
    },
    bottomButtonContainer: {
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-around",
        width: "100%",
        padding: 10,
        gap: 10,
        marginBottom: 20,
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
    },
    dateSelectButton: {
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        marginVertical: 5,
        height: 50,
        backgroundColor: '#f1f1f1',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: "#ccc",
        paddingVertical: 10,
        paddingHorizontal: 10,
    },
    cancelButtonText: {
        fontSize: 16,
        color: '#888',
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
    },
    saveButtonText: {
        fontSize: 16,
        color: '#FFF',
    },
});