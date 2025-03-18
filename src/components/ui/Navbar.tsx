import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions, Image } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import selTab from '../../assets/navSelector.png';

const { width } = Dimensions.get('window');

const Navbar = ({ currentScreen, setCurScreen }: any) => {

    return (
        <View style={styles.navBar}>

            <TouchableOpacity 
                onPress={()=>setCurScreen('home')}
                style={styles.navItem}>
                <MaterialCommunityIcons name={`${currentScreen === "home" ? "home-variant": "home-variant-outline"}`} size={24} color={`${currentScreen === "home" ? "#d81b60" : "#000"}`} />
                <Text style={styles.navText}>Home</Text>
                <Image source={selTab} style={{...styles.navSelector, opacity: currentScreen === "home" ? 1 : 0}} />
            </TouchableOpacity>

            <TouchableOpacity 
                onPress={()=>setCurScreen('network')}
                style={styles.navItem}>
                <Ionicons name={`${currentScreen === "network" ? "heart": "heart-outline"}`} size={24} color={`${currentScreen === "network" ? "#d81b60" : "#000"}`} />
                <Text style={styles.navText}>Network</Text>
                <Image source={selTab} style={{...styles.navSelector, opacity: currentScreen === "network" ? 1 : 0}} />
            </TouchableOpacity>

            <TouchableOpacity 
                onPress={()=>setCurScreen('chat')}
                style={styles.navItem}>
                <Ionicons name={`${currentScreen === "chat" ? "notifications-sharp": "notifications-outline"}`} size={24} color={`${currentScreen === "chat" ? "#d81b60" : "#000"}`} />
                <Text style={styles.navText}>Chat</Text>
                <Image source={selTab} style={{...styles.navSelector, opacity: currentScreen === "chat" ? 1 : 0}} />
            </TouchableOpacity>

            <TouchableOpacity 
                onPress={()=>setCurScreen('wallet')}
                style={styles.navItem}>
                <MaterialCommunityIcons name={`${currentScreen === "wallet" ? "wallet": "wallet-outline"}`} size={24} color={`${currentScreen === "wallet" ? "#d81b60" : "#000"}`} />
                <Text style={styles.navText}>Wallet</Text>
                <Image source={selTab} style={{...styles.navSelector, opacity: currentScreen === "wallet" ? 1 : 0}} />
            </TouchableOpacity>

            <TouchableOpacity 
                onPress={()=>setCurScreen('profile')}
                style={styles.navItem}>
                <MaterialCommunityIcons name={`${currentScreen === "profile" ? "account": "account-outline"}`} size={24} color={`${currentScreen === "profile" ? "#d81b60" : "#000"}`} />
                <Text style={styles.navText}>Profile</Text>
                <Image source={selTab} style={{...styles.navSelector, opacity: currentScreen === "profile" ? 1 : 0}} />
            </TouchableOpacity>

        </View>
    );
};


const styles = StyleSheet.create({
    navBar: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingTop: 10,
        backgroundColor: '#fff',
        borderTopColor: '#eaeaea',
    },
    navItem: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: width/5,
        paddingHorizontal: width/30
    },
    navSelector: {
        width: "100%",
        height: 10,
        marginTop: 5,
    },
    navText: {
        fontSize: 12,
        color: '#000',
    },
});

export default Navbar;
