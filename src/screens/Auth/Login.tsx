import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    ScrollView
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { apiCall } from '../../utils/api';
import { useDispatch } from "react-redux";
import { setUser } from "../../redux/slices/authSlice";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { showToast } from '../../utils/error';
import { handleEmailOTPSend } from '../../utils/functions';
import { Routes } from '../../navigators/RouteNames';

const { width, height } = Dimensions.get('window');

const LoginPage = ({navigation}) => {
    const dispatch = useDispatch();
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailFocused, setEmailFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);

    const handleLogin = async () => {
        if(!email || !password) {
            showToast('Please fill in all fields.');
            return;
        }
        console.log(email,password);
        const response = await apiCall("/auth/login", "post", {
            identifier: email,
            password: password,
        });
        console.log("login response = ", response);
        
        if(response?.success){
            console.log("response success");
            if (!response?.data?.user?.isEmailVerified && !response?.data?.user?.isAadharVerified) {
                showToast("Email & Aadhar not verified! Please verify to login.");
                showToast("Email OTP sent successfully!");
                const otpSent = await handleEmailOTPSend(email, false);
                if(otpSent)
                    navigation.navigate(Routes?.auth?.Otp, {email: email, nextPath: Routes.auth?.Aadhaar});
                else
                    showToast('Failed to send OTP. Try logging in later');
                return;
            }

            if (!response?.data?.user?.isEmailVerified) {
                showToast("Email not verified! Please verify your email.");
                showToast("OTP sent successfully!");
                const otpSent = await handleEmailOTPSend(email, false);
                if(otpSent)
                    navigation.navigate(Routes.auth.Otp, {email: email, nextPath: Routes.auth.Login});
                else
                    showToast('Failed to send OTP. Try logging in later');
                return;
            }
    
            if (!response?.data?.user?.isAadharVerified) {
                showToast("Aadhar not verified! Please verify your aadhar.");
                navigation.navigate(Routes.auth.Aadhaar);
                return;
            }

            const userData = response.data.user;
            AsyncStorage.setItem('token', JSON.stringify(response?.data?.accessToken));
            AsyncStorage.setItem('user', JSON.stringify(userData));
            dispatch(setUser({ user: userData, token: response?.data?.accessToken }));
            navigation.replace("Main");
        } else {
            console.log("response failed");
            showToast(response?.message || "Login failed");
        }
    };

    const handleForgotPassword = async () => {
        if(!email) {
            showToast('Please enter your Email ID');
            return;
        }
        const otpSent = await handleEmailOTPSend(email, true);
        if(otpSent)
            navigation.navigate(Routes.auth.Otp, {email: email, nextPath: Routes.auth.ResetPassword });
    };

    return (
        <View style={styles.container}>
          {/* <View style={styles.imagePlaceholder}></View> */}
        
        
            <Text style={styles.title}>Welcome to IRL Social</Text>
            <Text style={styles.subtitle}>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris finibus justo nisi,
            </Text>
            <TextInput
                style={[styles.input, emailFocused && styles.inputFocused]}
                placeholder="Username or Email"
                placeholderTextColor="#aaa"
                value={email}
                maxLength={100}
                onChangeText={setEmail}
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
            />

            {/* Password Input */}
            <View style={[styles.passwordContainer, passwordFocused && styles.inputFocused]}>
                <TextInput
                    style={styles.passwordInput}
                    placeholder="Password"
                    placeholderTextColor="#aaa"
                    maxLength={100}
                    secureTextEntry={!passwordVisible}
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

            {/* Forget Password Link */}
            <TouchableOpacity style={styles.forgotPasswordButton} onPress={handleForgotPassword}>
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            {/* Login Button */}
            <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
                <Text style={styles.loginButtonText}>Log In</Text>
            </TouchableOpacity>

            {/* Signup Link */}
            <View style={styles.signupButton}>
                <Text style={styles.signupText}>
                    Don’t have an account? 
                </Text>
                <Text 
                        onPress={()=>{ navigation.navigate('Register') }}
                        style={styles.signupHighlight}>
                        Sign up
                    </Text>
            </View>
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
    imagePlaceholder: {
        width: width ,
        height: height * 0.37,
       // borderRadius: 50,
        backgroundColor: '#D9D9D9',
        marginBottom: 30,
        marginTop:-85,
        borderBottomLeftRadius:50,
        borderBottomRightRadius:50,
    },
    input: {
        width: '100%',
        backgroundColor: '#FCF7F1',
        borderRadius: 10,
        padding: 10,
        fontSize: 16,
        color: '#333',
        marginBottom: 15,
        borderWidth: 1,
       
        borderBottomWidth: 3,
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 3,
    },
    inputFocused: {
        borderColor: '#000',
        borderWidth: 1.5,
    },
    passwordContainer: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FCF7F1',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#ccc',
        borderBottomWidth: 3,
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 3,
    },
    passwordInput: {
        flex: 1,
        padding: 10,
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
        color: '#1C9E5E',
        fontWeight: '600',
    },
    loginButton: {
        marginTop: 20,
        backgroundColor: '#1C9E5E',
        paddingVertical: 12,
        paddingHorizontal: 32,
        borderRadius: 10,
        elevation: 3,
        width: width * .9,
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 3,
        borderBottomWidth: 3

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
        color: '#1C9E5E',
        fontWeight: '600',
        marginLeft: 10,
    },
});

export default LoginPage;
