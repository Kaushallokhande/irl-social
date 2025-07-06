import React, { useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    Image,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    TouchableWithoutFeedback,
    Keyboard
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { apiCall } from '../../utils/api';
import { useDispatch } from "react-redux";
import { setUser } from "../../redux/slices/authSlice";
import {  setProfile } from '../../redux/slices/ProfileSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { showToast } from '../../utils/error';
import { handleEmailOTPSend } from '../../utils/functions';
import { Routes } from '../../navigators/RouteNames';
import { decrypt } from "../../utils/encryption";
import LoginImage from '../../assets/LoginBackgroundImage.png';
import irlSocial from '../../assets/irl-social.png';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

const { width, height } = Dimensions.get('window');

const LoginPage = ({ navigation }) => {
    const dispatch = useDispatch();
    
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailFocused, setEmailFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);
    const [loginLoading, setLoginLoading] = useState(false);
    const passwordRef = useRef<TextInput>(null);

    const handleLogin = async () => {
        if (!email || !password) {
            showToast('Please fill in all fields.');
            return;
        }
        setLoginLoading(true);
        const response = await apiCall("/auth/login", "post", {
            identifier: email,
            password: password,
        });
        console.log("login response = ", response);
        
        if(response?.success){
            console.log("response success");
            // console.log("emaillogin",email);
            if (!response?.data?.user?.isEmailVerified && !response?.data?.user?.isAadharVerified) {
                showToast("Email & Aadhar not verified! Please verify to login.");
                showToast("Email OTP sent successfully!");
                const otpSent = await handleEmailOTPSend(email, false);
                // console.log("emaillogin",email);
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
                if (otpSent)
                    navigation.navigate(Routes.auth.Otp, { email: email, nextPath: Routes.auth.Login });
                else
                    showToast('Failed to send OTP. Try logging in later');
                return;
            }
    
            if (!response?.data?.user?.isAadharVerified) {
                showToast("Aadhar not verified! Please verify your aadhar.");
                navigation.navigate(Routes.auth.Aadhaar,{email:email});
                return;
            }

            const userData = response.data.user;
            AsyncStorage.setItem('token', JSON.stringify(response?.data?.accessToken));
            AsyncStorage.setItem('user', JSON.stringify(userData));
            dispatch(setUser({ user: userData, token: response?.data?.accessToken }));
            dispatch(setProfile({
                name: userData.fullName,
                username: userData.handle,
                following: userData.profileID.following,
                followers: userData.profileID.followers,
              }));
            navigation.replace("Main");
        } else {
            const message=JSON.parse(decrypt(response.encrypted));
            showToast( message?.message || "Login failed");
            setEmail('');
            setPassword('');
        }
        setLoginLoading(false);
    };

    const handleForgotPassword = async () => {
        if (!email) {
            showToast('Please enter your Email ID');
            return;
        }
        const otpSent = await handleEmailOTPSend(email, true);
        if (otpSent)
            navigation.navigate(Routes.auth.Otp, { email: email, nextPath: Routes.auth.ResetPassword });
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <ScrollView
                contentContainerStyle={styles.container}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <Image source={irlSocial} style={{marginTop:60}}  resizeMode="cover" />
                
                <Image source={LoginImage} style={[styles.imageContainer]} />
               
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
                    returnKeyType="next"
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    blurOnSubmit={false}
                />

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
                        ref={passwordRef}
                        returnKeyType="done"
                        onSubmitEditing={handleLogin}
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

                <TouchableOpacity style={styles.forgotPasswordButton} onPress={handleForgotPassword}>
                    <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
                    {
                        loginLoading 
                        ? <ActivityIndicator size="small" color="#fff" /> 
                        : <Text style={styles.loginButtonText}>Log In</Text>
                    }
                </TouchableOpacity>

                {/* <TouchableOpacity style={styles.GoogleButton} onPress={handleLogin}>
                    <MaterialCommunityIcons style={styles.GoogleButtonText} name="google" size={30} color="#000" />
                    <Text style={styles.GoogleButtonText}>Continue with Google</Text>
                </TouchableOpacity> */}

                <View style={styles.signupButton}>
                    <Text style={styles.signupText}>
                        Don’t have an account?
                    </Text>
                    <Text
                        onPress={() => { navigation.navigate('Register') }}
                        style={styles.signupHighlight}>
                        Sign up
                    </Text>
                </View>
            </ScrollView>
            </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#f9f7f4',
        alignItems: 'center',
        paddingHorizontal: width * 0.05,
        paddingBottom: 60
    },
    imageContainer: {

        alignSelf: 'center',
        resizeMode:'contain',
        width:350,
        height:300,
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
    GoogleButton: {
        marginTop: 20,
        backgroundColor: '#fff',
        paddingVertical: 12,
        paddingHorizontal: 32,
        borderRadius: 10,
        elevation: 3,
        width: width * .9,
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 3,
        borderBottomWidth: 3,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
    },
    GoogleButtonText: {
        color: '#000',
        fontWeight: '800',
        marginLeft: 22
    },
    loginButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
        textAlign: 'center',
    },
    signupButton: {
        marginTop: 20,
        flexDirection: "row",
        justifyContent: 'center',
    },
    signupText: {
        fontSize: 14,
        color: '#666',
    },
    signupHighlight: {
        color: 'blue',
        fontWeight: '600',
        marginLeft: 10,
    },
});

export default LoginPage;
