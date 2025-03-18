import { View, Text, StyleSheet, Touchable, TouchableOpacity } from 'react-native'
import React from 'react'
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export default function SettingsOptions({currentPage, setCurrentPage}: any) {
    console.log("currentPage", currentPage);
    
    return (
        <View style={styles.container}>
            {/* FEEDBACK CARD */}
            <TouchableOpacity 
                onPress={()=>setCurrentPage(1)}
                style={styles.card}>
                <MaterialCommunityIcons name="message" size={25} color="#d81b60" />
                <Text style={styles.cardText}>Feedback</Text>
            </TouchableOpacity>

            {/* REPORT CARD */}
            <TouchableOpacity 
                onPress={()=>setCurrentPage(2)}
                style={styles.card}>
                <MaterialCommunityIcons name="file-document" size={25} color="#d81b60" />
                <Text style={styles.cardText}>Report</Text>
            </TouchableOpacity>

            {/* HELP CENTER CARD */}
            <TouchableOpacity 
                onPress={()=>setCurrentPage(3)}
                style={styles.card}>
                <MaterialCommunityIcons name="help-circle" size={25} color="#d81b60" />
                <Text style={styles.cardText}>Help Center</Text>
            </TouchableOpacity>

            {/* TERMS & CONDITIONS CARD */}
            <TouchableOpacity 
                onPress={()=>setCurrentPage(4)}
                style={styles.card}>
                <MaterialCommunityIcons name="file-document-multiple" size={25} color="#d81b60" />
                <Text style={styles.cardText}>Terms & Conditions</Text>
            </TouchableOpacity>

            {/* PAYMENT POLICY CARD */}
            <TouchableOpacity 
                onPress={()=>setCurrentPage(5)}
                style={styles.card}>
                <MaterialCommunityIcons name="credit-card" size={25} color="#d81b60" />
                <Text style={styles.cardText}>Payment Policy</Text>
            </TouchableOpacity>
        </View>
    )
}


const styles= StyleSheet.create({
    container: {
        width: "100%",
        backgroundColor: "#fff",
        overflow: "scroll"
    },
    card : {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: 15,
        padding: 15,
        marginLeft: 20,
        marginBottom: 5,
    },
    cardText: {
        fontSize: 18,
        fontWeight: "600",
        color: "#000"
    }, 
});