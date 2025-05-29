import { useDispatch } from "react-redux";
import { logout } from "../../redux/slices/authSlice";
import { clearContent } from "../../redux/slices/contentSlice";
import { clearFilter } from "../../redux/slices/filterSlice";
import { Button } from "react-native-paper";
import React from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Routes } from "../../navigators/RouteNames";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { clearChats } from "../../redux/slices/chatSlice";

export const LogoutButton = ({ navigation }) => {
    const dispatch = useDispatch();

    const handleLogout = async () => {
        dispatch(logout());
        dispatch(clearContent());
        dispatch(clearFilter());
        dispatch(clearChats());

        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');

        console.log("Cleared Token and User Data from Local Storage");
        console.log("Logged out successfully!");

        // Navigate to login or another screen
        navigation.replace("Auth");
    };

    //   return <Button label="Logout" onPress={handleLogout} />;
    return (
        <TouchableOpacity
            onPress={async () => {
                handleLogout();
            }}
            style={styles.extraActionsRedContainer}>
            <Text style={{ fontSize: 13, fontWeight: "400", color: "#fff" }}>
                Log Out
            </Text>
        </TouchableOpacity>
    )
};

const styles = StyleSheet.create({
    extraActionsRedContainer: {
        width: "100%",
        flex: 1,
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-around",
        backgroundColor: "red",
        padding: 10,
        borderRadius: 5,
        borderWidth: 1,
        borderColor: '#000',
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderBottomWidth: 3,
        borderRightWidth: 3,
    },
});