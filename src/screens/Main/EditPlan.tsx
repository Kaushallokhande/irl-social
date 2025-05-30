import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useRoute } from '@react-navigation/native'
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import { SLOT_TIME_OBJ_ARRAY } from "../../utils/data";
import { apiCall } from '../../utils/api';
import { showToast } from '../../utils/error';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';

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

// console.log(SLOT_TIME_OBJ_ARRAY);

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function EditPlan({navigation}) {
   
    const route = useRoute();
    const plan = route?.params?.plan || null;
    const task = route?.params?.task || null;
    const curUser = useSelector((state: RootState) => state.auth.user);
    const [planName, setPlanName] = useState(''); 
    const [planPrice, setPlanPrice] = useState(0); 
    const [planLocation, setPlanLocation] = useState(''); 
    const [planDescription, setPlanDescription] = useState(''); 
    const [planAddNotes, setPlanAddNotes] = useState(''); 
    const [planAvDays, setPlanAvDays] = useState([]); 
    const [planAvSlots, setPlanAvSlots] = useState([]); 

    useEffect(()=>{ 
        if(!plan) return;
        setPlanName(plan?.planname);
        setPlanPrice(plan?.price);
        setPlanLocation(plan?.location);
        setPlanDescription(plan?.description);
        setPlanAddNotes(plan?.addtionalNote);
        setPlanAvDays(plan?.availableDays);
        setPlanAvSlots(plan?.timeSlots);
    },[]);

    const toggleAvDays = (day) => {
        setPlanAvDays((prevDays) =>
            prevDays.includes(day)
                ? prevDays.filter((d) => d !== day) // Remove the day if already present
                : [...prevDays, day] // Add the day if not present
        );
    };
    const toggleAvSlots = (slot) => {
        setPlanAvSlots((prevSlots) =>
            prevSlots.includes(slot)
                ? prevSlots.filter((d) => d !== slot) // Remove the day if already present
                : [...prevSlots, slot] // Add the day if not present
        );
    };
    const handleSubmitButtonClicked = () => {
        if(task=="create")
            handleCreatePlan();
        else
            handleEditPlan();
    }; 
    const handleEditPlan = async () => {
        
        if((!planName || planName=="") && (!planPrice || planPrice==0)) {
            showToast("Plan Name & Price are required !");
            return;
        } else if (!planName || planName=="") {
            showToast("Plan Name is required !");
            return;
        }
        const data = {
            planname: planName, 
            price: planPrice, 
            description: planDescription, 
            userID: curUser?._id, 
            location: planLocation, 
            availableDays: planAvDays, 
            timeSlots: planAvSlots, 
            additionalNote: planAddNotes
        }
        try {
            const response = await apiCall(`/plan/${plan?._id}`, "post", data);
            if(response?.statusCode==200) {
                showToast("Plan updated successfully");
                navigation.goBack();
            }
        } catch (error) {
            showToast("Error while editing plan");
        }
    }; 
    const handleCreatePlan = async () => {
        if((!planName || planName=="") && (!planPrice || planPrice==0)) {
            showToast("Plan Name & Price are required !");
            return;
        } else if (!planName || planName=="") {
            showToast("Plan Name is required !");
            return;
        }
        const data = {
            planname: planName, 
            price: planPrice, 
            description: planDescription, 
            userID: curUser?._id, 
            location: planLocation, 
            availableDays: planAvDays, 
            timeSlots: planAvSlots, 
            additionalNote: planAddNotes
        }
        try {
            const response = await apiCall("/plan/create", "post", data);
            if(response?.statusCode==201) {
                showToast("Plan added successfully");
                navigation.goBack();
            }
        } catch (error) {
            showToast("Error while adding plan");
        }
    }; 
    if(!SLOT_TIME_OBJ_ARRAY || 
        !weekDays || 
        SLOT_TIME_OBJ_ARRAY.length==0 || 
        weekDays.length==0 || 
        task==null 
    ) return null;
    return (
        <ScrollView style={styles.container}>
            
            {/* TOP BAR */}
            <View style={styles.header}>
                <Text style={{ fontSize: 20, fontWeight: "700", color: "#000" }}>
                    {task=="edit" ? "Edit" : "Create"} Plan
                </Text>
            </View>

            <View style={styles.inputFieldsContainer}>
                
                {/* NAME FIELD */}
                <Text style={styles.inputFieldLabel}>Plan Name</Text>
                <TextInput 
                    style={styles?.inputField}
                    maxLength={100}
                    placeholder="Your plan name..."
                    placeholderTextColor={"#888"}
                    value={planName}
                    onChangeText={(e)=>setPlanName(e)}
                />

                {/* PRICE FIELD */}
                <Text style={styles.inputFieldLabel}>Plan Price (₹)</Text>
                <TextInput  
                    style={styles?.inputField}
                    maxLength={10}
                    placeholder="Price of plan..."
                    placeholderTextColor={"#888"}
                    value={planPrice.toString()} // Convert number to string
                    onChangeText={(text) => setPlanPrice(Number(text) || 0)} // Convert string to number
                    inputMode="numeric"
                />

                {/* LOCATION FIELD */}
                <Text style={styles.inputFieldLabel}>Location</Text>
                <TextInput 
                    style={styles?.inputField}
                    maxLength={100}
                    placeholder="Location of plan..."
                    placeholderTextColor={"#888"}
                    value={planLocation}
                    onChangeText={(e)=>setPlanLocation(e)}
                />

                {/* DESCRIPTION FIELD */}
                <Text style={styles.inputFieldLabel}>Description</Text>
                <TextInput 
                    style={styles?.inputField}
                    placeholder="Description of plan..."
                    maxLength={500}
                    placeholderTextColor={"#888"}
                    value={planDescription}
                    onChangeText={(e)=>setPlanDescription(e)}
                />

                {/* ADDITIONAL NOTES FIELD */}
                <Text style={styles.inputFieldLabel}>Additional notes</Text>
                <TextInput 
                    style={styles?.inputField}
                    placeholder="Additional notes..."
                    placeholderTextColor={"#888"}
                    maxLength={500}
                    value={planAddNotes}
                    onChangeText={(e)=>setPlanAddNotes(e)}
                />

                {/* AVAILABLE DAYS FIELD */}
                <Text style={styles.inputFieldLabel}>Available Days</Text>
                {weekDays && weekDays.map((day, index)=>(
                    <TouchableOpacity 
                        key={index} style={styles.daysList} 
                        onPress={()=>toggleAvDays(day)}>
                        { planAvDays.includes(day) && <MaterialCommunityIcons 
                            name="checkbox-marked-circle" 
                            size={18} color="#D81B60" 
                        />}
                        { !planAvDays.includes(day) && <MaterialCommunityIcons 
                            name="checkbox-blank-circle-outline" 
                            size={18} color="#D81B60" 
                        />}
                        <Text style={styles.simpleText}>{day}</Text>
                    </TouchableOpacity>
                ))}

                {/* TIME SLOT SELECTION SECTION */}
                <Text style={styles.inputFieldLabel}>Available Slots</Text>
                <View style={styles.daysListContainer} >
                    { SLOT_TIME_OBJ_ARRAY.map((slot, index)=>(
                        <TouchableOpacity 
                            key={index} style={styles.daysList} 
                            onPress={()=>toggleAvSlots(slot.slot)}>
                                { planAvSlots.includes(slot.slot) && <MaterialCommunityIcons 
                                name="checkbox-marked-circle" 
                                size={18} color="#D81B60" 
                            />}
                            { !planAvSlots.includes(slot.slot) && <MaterialCommunityIcons 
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
                            {task=="edit" ? "Edit" : "Create"}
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
        width: "100%",
        marginHorizontal: "auto",
        marginVertical: 5,
        height: 45,
        backgroundColor: '#FFF',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: "#ccc",
        paddingVertical: 10,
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
        backgroundColor: '#1C9E5E',
        borderRadius: 15,
        paddingVertical: 10,
        paddingHorizontal: 10,
    },
    saveButtonText: {
        fontSize: 16,
        color: '#FFF',
    },
});