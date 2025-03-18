import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { apiCall } from '../../utils/api';
import { showToast } from '../../utils/error';
import { Routes } from '../../navigators/RouteNames';
import { useRoute } from '@react-navigation/native';
const { width, height } = Dimensions.get('window');

const ResetPassword = ({navigation}) => {
    const route = useRoute();
    const email = route?.params?.email || "";
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordFocused, setPasswordFocused] = useState(false);
    const [confirmPasswordFocused, setConfirmPasswordFocused] = useState(false);

    const handleResetPassword = async () => {
        if(!password || !confirmPassword) {
            showToast('Please fill in all fields.');
            return;
        } else if ( password != confirmPassword ) {
            showToast('Passwords do not match.');
            return;
        }
        try {
            const response = await apiCall("/auth/forget-password", "post", {
                email: email,
                newPassword: password,
            });
            if( response.status==200 || response.statusCode==200 ) {
                showToast(response.message);
                navigation.navigate(Routes.auth.Login);
            } else {
                showToast(response.message);
            }
        } catch (error) {
            showToast(error.message);
        }
        
    };

    return (
        <View style={styles.container}>
            {/* Title and Subtitle */}
            <Text style={styles.title}>Reset Password</Text>
            <Text style={styles.subtitle}>
                Create a new password for your account !
            </Text>

            {/* Password Input */}
            <View style={[styles.passwordContainer, passwordFocused && styles.inputFocused]}>
                <TextInput
                    style={styles.passwordInput}
                    placeholder="Password"
                    placeholderTextColor="#aaa"
                    secureTextEntry={!passwordVisible}
                    maxLength={100}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setPasswordFocused(true)}
                    onBlur={() => setPasswordFocused(false)}
                />
                <TouchableOpacity
                    style={styles.iconContainer}
                    onPress={() => setPasswordVisible(!passwordVisible)}
                >
                    <MaterialCommunityIcons
                        name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
                        size={24}
                        color="#aaa"
                    />
                </TouchableOpacity>
            </View>

            {/* Password Input */}
            <View style={[styles.passwordContainer, confirmPasswordFocused && styles.inputFocused]}>
                <TextInput
                    style={styles.passwordInput}
                    placeholder=" Re-enter Password"
                    placeholderTextColor="#aaa"
                    secureTextEntry={!passwordVisible}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    onFocus={() => setConfirmPasswordFocused(true)}
                    onBlur={() => setConfirmPasswordFocused(false)}
                />
                <TouchableOpacity
                    style={styles.iconContainer}
                    onPress={() => setPasswordVisible(!passwordVisible)}
                >
                    <MaterialCommunityIcons
                        name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
                        size={24}
                        color="#aaa"
                    />
                </TouchableOpacity>
            </View>


            {/* Login Button */}
            <TouchableOpacity style={styles.loginButton} onPress={handleResetPassword}>
                <Text style={styles.loginButtonText}>Change Password</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9f7f4',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: width * 0.05,
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        color: '#333',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 30,
    },
    input: {
        width: '100%',
        backgroundColor: 'transparent',
        borderRadius: 10,
        padding: 15,
        fontSize: 16,
        color: '#333',
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#ccc',
    },
    inputFocused: {
        borderColor: '#d81b60',
        borderWidth: 1.5,
    },
    passwordContainer: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'transparent',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#ccc',
        marginBottom: 15,
    },
    passwordInput: {
        flex: 1,
        padding: 15,
        fontSize: 16,
        color: '#333',
    },
    iconContainer: {
        paddingHorizontal: 15,
    },
    forgotPasswordButton: {
        alignSelf: 'flex-end',
        marginTop: 10,
    },
    forgotPasswordText: {
        fontSize: 14,
        color: '#d81b60',
        fontWeight: '600',
    },
    loginButton: {
        marginTop: 20,
        backgroundColor: '#d81b60',
        paddingVertical: 12,
        paddingHorizontal: 32,
        borderRadius: 10,
        elevation: 3,
        width: width * .9,
    },
    loginButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
        display: 'flex',
        textAlign: 'center',
        justifyContent: 'center',
    },
    signupButton: {
        marginTop: 20,
        position: 'absolute',
        bottom: height * 0.04,
        flexDirection: "row"
    },
    signupText: {
        fontSize: 14,
        color: '#666',
    },
    signupHighlight: {
        color: '#d81b60',
        fontWeight: '600',
        marginLeft: 10,
    },
});

export default ResetPassword;
