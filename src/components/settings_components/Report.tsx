import { View, Text, TouchableOpacity, TextInput, StyleSheet, ScrollView } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { showToast } from '../../utils/error';
import { apiCall } from '../../utils/api';
import { handleFormatDateToString } from '../../utils/functions';

export default function Report() {
    const [reportHistory, setReportHistory] = useState<any>(null);
    const [reportText, setReportText] = useState('');
    const [loading, setLoading] = useState(false);
    const curUser = useSelector((state: RootState) => state.auth.user);

    // console.log(reportHistory[0]);
    

    useEffect(() => {
        handleFetchReportHistory();
    }, []);
    const handleFetchReportHistory = async () => {
        try {
            const response = await apiCall(`/report/${curUser._id}`, "get");
            if (response.statusCode === 200) {
                setReportHistory(response.data);
            } else {
                setReportHistory([]);
            }
        } catch (error) {
            setReportHistory([]);
            console.log(error);
        }
    };
    const handleSubmitReport = async () => {
            if(loading) return;
            if(!reportText || reportText=="") return showToast("Please enter your issue !");
            setLoading(true);
            try {
                const response = await apiCall(`/report`, "post", { 
                    userID: curUser?._id, 
                    reportType: "Bug Report",
                    email: curUser?.email, 
                    description: reportText
                });
                console.log(response);
                if (response.statusCode === 201) {
                    setReportText("");
                    showToast("Bug reported successfully!");    
                } else {
                    showToast(response.message);
                }
            } catch (error) {
                console.log(error);
                showToast("Failed to submit report");
            }
            setLoading(false);
    };

    return (
        <ScrollView style={styles.container}>
            {/* HEADING */}
            <Text style={styles.headerText}>Submit Report</Text>

            {/* REPORT FIELD */}
            <TextInput 
                style={styles?.inputField}
                placeholder="Write your issue here..."
                placeholderTextColor={"#888"}
                value={reportText}
                maxLength={500}
                onChangeText={(e)=>setReportText(e)}
                numberOfLines={5}
                multiline={true}
            />

            {/* SUBMIT BUTTON */}
            <TouchableOpacity 
                onPress={handleSubmitReport}
                style={ loading ? styles.disabledButtonBox : styles.buttonBox}>
                <Text style={styles.buttonText}>{ loading ? "Reporting" : "Submit Report"}</Text>
            </TouchableOpacity>

            {/* REPORTS HISTORY */}
            <Text style={styles.headerText}>Reports History</Text>
            { reportHistory && reportHistory?.map((item: any, index: number) => (
                <View key={index} style={styles.reportHistoryContainer}>
                    <Text style={styles.reportTypeText}>
                        {item.reportType}
                    </Text>
                    <Text style={styles.reportDescriptionText}>
                        {item.description}
                    </Text>
                    <Text style={
                            item.status=="Pending" ? styles.reportStatusTextPending 
                            : item.status=="Reviewed" ? styles.reportStatusTextReviewed : styles.reportStatusTextResolved
                        }>
                        {item.status}
                    </Text>
                    <Text style={styles.reportTimeText}>
                        Reported on : {handleFormatDateToString(item.updatedAt)}
                    </Text>
                </View>
            ))}
            { reportHistory==null && 
                <Text style={styles.alertText}>Loading...</Text>
            }
            { reportHistory && reportHistory?.length==0 && 
                <Text style={styles.alertText}>No Reports found</Text>
            }
            <View style={styles.spacer}></View>
        </ScrollView>
    )
}


const styles= StyleSheet.create({
    container: {
        flex: 1,
        width: "100%",
        backgroundColor: "#fff",
        overflow: "scroll",
        padding: 15,
    },
    spacer: {
        height: 50,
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
        fontSize: 17,
        marginTop: 13,
        fontWeight: "600",
        color: "#000"
    },
    inputField: {
        width: "100%",
        marginVertical: 15,
        maxHeight: 150,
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
        backgroundColor: "#d81b60",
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
        padding: 10,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 40,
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
        alignItems: "center",
        marginBottom: 40,
    },
    reportHistoryContainer: {
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        justifyContent: "space-between",
        backgroundColor: "#f1f1f1",
        borderRadius: 15,
        padding: 10,
        gap: 15,
        marginVertical: 10,
    },
    reportTypeText: {
        fontSize: 17,
        color: "#000",
        fontWeight: "800"
    },
    reportDescriptionText: {
        fontSize: 16,
        color: "#000",
        fontWeight: "600"
    },
    reportStatusTextPending: {
        fontSize: 12,
        color: "#FFF",
        fontWeight: "600",
        backgroundColor: "#ff7733",
        paddingHorizontal: 15,
        paddingVertical: 4,
        borderRadius: 20
    },
    reportStatusTextReviewed: {
        fontSize: 12,
        color: "#FFF",
        fontWeight: "600",
        backgroundColor: "#ffcc00",
        paddingHorizontal: 15,
        paddingVertical: 4,
        borderRadius: 20
    },
    reportStatusTextResolved: {
        fontSize: 12,
        color: "#FFF",
        fontWeight: "600",
        backgroundColor: "#00cc00",
        paddingHorizontal: 15,
        paddingVertical: 4,
        borderRadius: 20
    },
    reportTimeText: {
        fontSize: 12,
        color: "#FFF",
        fontWeight: "600",
        backgroundColor: "#888",
        paddingHorizontal: 15,
        paddingVertical: 4,
        borderRadius: 20
    },
    alertText: {
        fontSize: 16,
        color: "#888",
        fontWeight: "700",
        marginHorizontal: "auto",
        padding: 30
    },
});