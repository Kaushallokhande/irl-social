import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native'
import React, { useState } from 'react'
import { apiCall } from '../../utils/api';
import { showToast } from '../../utils/error';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';

export default function Feedback() {
    const [email, setEmail] = useState('');
    const [feedback, setFeedback] = useState('');
    const [feedbackType, setFeedbackType] = useState('');
    const [loading, setLoading] = useState(false);
    const curUser = useSelector((state: RootState) => state.auth.user);

    const handleSubmitFeedback = async () => {
        if(loading) return;
        if(!email || email=="" || !feedback || feedback=="" || !feedbackType || feedbackType=="") return showToast("Please fill all the fields");
        setLoading(true);
        try {
            const response = await apiCall(`/feedback`, "post", { 
                userID: curUser?._id, 
                feedback: feedback, 
                improvement: feedbackType, 
                email: email
            });
            console.log(response);
            if (response.statusCode === 201) {
                setEmail("");
                setFeedback("");
                setFeedbackType("");
                showToast("Feedback submitted successfully!");    
            } else {
                showToast(response.message);
            }
        } catch (error) {
            console.log(error);
            showToast("Failed to submit feedback");
        }
        setLoading(false);
    };

    return (
        <View style={styles.container}>
            <View>
                <Text style={styles.headerText}>Submit Feedback</Text>

                {/* NAME FIELD */}
                <Text style={styles.inputFieldLabel}>Email</Text>
                <TextInput 
                    style={styles?.inputField}
                    placeholder="Enter your email..."
                    placeholderTextColor={"#888"}
                    maxLength={100}
                    value={email}
                    onChangeText={(e)=>setEmail(e)}
                />

                {/* FEEDBACK FIELD */}
                <Text style={styles.inputFieldLabel}>Feedback</Text>
                <TextInput 
                    style={styles?.feedbackInputField}
                    placeholder="Share your thoughts here..."
                    placeholderTextColor={"#888"}
                    maxLength={500}
                    value={feedback}
                    onChangeText={(e)=>setFeedback(e)}
                    multiline={true}
                    numberOfLines={4}
                />

                {/* FEEDBACK TYPE */}
                <Text style={styles.inputFieldLabel}>Feedback Category</Text>
                <View style={styles.optionContainer}>
                    <TouchableOpacity 
                        onPress={()=>setFeedbackType("General")}
                        style={ feedbackType==="General" ? styles.selectedOptionBox : styles.optionBox}>
                        <Text style={feedbackType==="General" ? styles.selectedOptionText : styles.optionText}>General</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        onPress={()=>setFeedbackType("Feature")}
                        style={ feedbackType==="Feature" ? styles.selectedOptionBox : styles.optionBox}>
                        <Text style={feedbackType==="Feature" ?  styles.selectedOptionText : styles.optionText}>Feature</Text>
                    </TouchableOpacity>
                </View>
            </View>
            <TouchableOpacity 
                onPress={handleSubmitFeedback}
                style={ loading ? styles.disabledButtonBox : styles.buttonBox}>
                <Text style={styles.buttonText}>{ loading ? "Submitting" : "Submit Feedback"}</Text>
            </TouchableOpacity>
        </View>
    )
}


const styles= StyleSheet.create({
    container: {
        flex: 1,
        width: "100%",
        backgroundColor: "#fff",
        overflow: "scroll",
        padding: 15,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
    },
    headerText : {
        fontSize: 20,
        color: "#000",
        fontWeight: "600"
    },
    header : {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 10
    }, 
    inputFieldLabel: {
        fontSize: 15,
        marginTop: 13,
        fontWeight: "600",
        color: "#000"
    },
    inputField: {
        width: "100%",
        marginVertical: 5,
        maxHeight: 100,
        backgroundColor: '#FFF',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: "#ccc",
        paddingVertical: 10,
        paddingHorizontal: 10,
        paddingLeft: 20,
        fontSize: 14,
        color: '#000',
        display: "flex",
    },
    feedbackInputField: {
        width: "100%",
        marginVertical: 5,
        maxHeight: 100,
        backgroundColor: '#FFF',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: "#ccc",
        paddingVertical: 12,
        paddingHorizontal: 10,
        paddingLeft: 20,
        fontSize: 14,
        color: '#000',
        display: "flex",
        textAlignVertical: "top"
    },
    optionContainer: {
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginTop: 10,
        gap: 10,
    },
    optionBox: {
        flex: 1,
        backgroundColor: "#f1f1f1",
        borderRadius: 10,
        padding: 10,
        display: "flex",
        justifyContent: "center",
        alignItems: "center"
    },
    optionText: {
        fontSize: 16,
        color: "#000",
        fontWeight: "600"
    },
    selectedOptionBox: {
        flex: 1,
        backgroundColor: "#1C9E5E",
        borderRadius: 10,
        padding: 10,
        display: "flex",
        justifyContent: "center",
        alignItems: "center"
    },
    selectedOptionText: {
        fontSize: 16,
        color: "#FFF",
        fontWeight: "600"
    },
    buttonBox: {
        backgroundColor: "#1C9E5E",
        borderRadius: 10,
        padding: 15,
        marginTop:10,
        display: "flex",
        justifyContent: "center",
        alignItems: "center"
    },
    buttonText: {
        fontSize: 16,
        color: "#FFF",
        fontWeight: "600"
    },
    disabledButtonBox: {
        backgroundColor: "#1C9E5E",
        borderRadius: 10,
        padding: 10,
        display: "flex",
        justifyContent: "center",
        alignItems: "center"
    },
});