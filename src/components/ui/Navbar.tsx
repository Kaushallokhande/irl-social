import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';

const { width } = Dimensions.get('window');

const Navbar = ({ currentScreen, setCurScreen }: any) => {
    return (
        <View style={styles.navBar}>
            {navItems.map((item) => (
                <TouchableOpacity
                    key={item.key}
                    onPress={() => setCurScreen(item.key)}
                    style={styles.navItem}
                    activeOpacity={0.8}
                >
                    {currentScreen === item.key && (
                        <View style={styles.circleHighlight} />
                    )}
                    {item.iconLib === 'MaterialCommunityIcons' ? (
                        <MaterialCommunityIcons
                            name={currentScreen === item.key ? item.iconActive : item.iconInactive}
                            size={24}
                            color={currentScreen === item.key ? "#FFD000" : "#909090"}
                        />
                    ) : (
                        <Ionicons
                            name={currentScreen === item.key ? item.iconActive : item.iconInactive}
                            size={24}
                            color={currentScreen === item.key ? "#FFD000" : "#909090"}
                        />
                    )}
                    <Text style={styles.navText}>{item.label}</Text>
                </TouchableOpacity>
            ))}
        </View>
    );
};

const navItems = [
    {
        key: 'home',
        label: 'Home',
        iconLib: 'MaterialCommunityIcons',
        iconActive: 'home-variant',
        iconInactive: 'home-variant-outline',
    },
    {
        key: 'network',
        label: 'Follow',
        iconLib: 'Ionicons',
        iconActive: 'heart',
        iconInactive: 'heart-outline',
    },
    {
        key: 'AddPost',
        label: 'Create',
        iconLib: 'Ionicons',
        iconActive: 'add',
        iconInactive: 'add-outline',
    },
    {
        key: 'Alert',
        label: 'Alert',
        iconLib: 'MaterialCommunityIcons',
        iconActive: 'bell',
        iconInactive: 'bell-outline',
    },
    {
        key: 'profile',
        label: 'Profile',
        iconLib: 'MaterialCommunityIcons',
        iconActive: 'account',
        iconInactive: 'account-outline',
    },
];

const styles = StyleSheet.create({
    navBar: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingTop: 10,
        paddingBottom: 5,
        backgroundColor: '#212121',
        borderTopColor: '#eaeaea',
    },
    navItem: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: width / 5,
        paddingVertical: 5,
    },
    navText: {
        fontSize: 12,
        color: '#D9D9D9',
        marginTop: 2,
    },
    circleHighlight: {
        position: 'absolute',
        top: -8,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FFD000',
        opacity: 0.25,
        zIndex: -1,
    },
});

export default Navbar;
