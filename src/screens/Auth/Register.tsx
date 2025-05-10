import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '../../utils/error';
import { apiCall } from '../../utils/api';
import { Routes } from '../../navigators/RouteNames';
import { handleEmailOTPSend } from '../../utils/functions';
const { width, height } = Dimensions.get('window');

const Register = ({navigation}) => {
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [mobile, setMobile] = useState('');
    const [nameFocused, setNameFocused] = useState(false);
    const [emailFocused, setEmailFocused] = useState(false);
    const [passwordFocused, setPasswordFocused] = useState(false);
    const [confPasswordFocused, setConfPasswordFocused] = useState(false);
    const [mobileFocused, setMobileFocused] = useState(false);

    const handleRegister = async () => {
        if(!name || !email || !password || !mobile || !confirmPassword) {
            showToast('Please fill in all fields.');
            return;
        }  else if ( password != confirmPassword ) {
            showToast('Passwords do not match.');
            return;
        }
        const handle = email.split('@')[0];
        const data = {
            fullName: name,
            handle: handle.toLowerCase(),
            email: email,
            mobile: mobile,
            password: password,
        };
        console.log("Your data to be registered = ", data);
        const response = await apiCall("/auth/register", "post", data);
        if(response.success) {
            showToast('Registered Successfully.');
            const otpSent = await handleEmailOTPSend(email, false);
            if(otpSent)
                navigation.navigate(Routes.auth.Otp, {email: email, nextPath: Routes.auth.Aadhaar});
            else
                showToast('Failed to send OTP. Try logging in later');
        } else {
            showToast(response.message);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.imagePlaceholder}></View>
                {/* Title and Subtitle */}
                <Text style={styles.title}>Welcome to IRL Social</Text>
                <Text style={styles.subtitle}>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris finibus justo nisi.
                </Text>

                {/* Email Input */}
                <TextInput
                    style={[styles.input, nameFocused && styles.inputFocused]}
                    placeholder="Name"
                    placeholderTextColor="#aaa"
                    value={name}
                    maxLength={100}
                    onChangeText={setName}
                    onFocus={() => setNameFocused(true)}
                    onBlur={() => setNameFocused(false)}
                />

                <TextInput
                    style={[styles.input, emailFocused && styles.inputFocused]}
                    placeholder="Email"
                    placeholderTextColor="#aaa"
                    maxLength={100}
                    value={email}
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
                        accessible
                        accessibilityLabel={
                            passwordVisible ? 'Hide password' : 'Show password'
                        }
                    >
                        <MaterialCommunityIcons
                            name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
                            size={24}
                            color="#aaa"
                        />
                    </TouchableOpacity>
                </View>

                {/* Confirm Password Input */}
                <View style={[styles.passwordContainer, confPasswordFocused && styles.inputFocused]}>
                    <TextInput
                        style={styles.passwordInput}
                        placeholder="Confirm Password"
                        maxLength={100}
                        placeholderTextColor="#aaa"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry={!confirmPasswordVisible}
                        onFocus={() => setConfPasswordFocused(true)}
                        onBlur={() => setConfPasswordFocused(false)}
                    />
                    <TouchableOpacity
                        style={styles.iconContainer}
                        onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}
                        accessible
                        accessibilityLabel={
                            confirmPasswordVisible
                                ? 'Hide confirm password'
                                : 'Show confirm password'
                        }
                    >
                        <MaterialCommunityIcons
                            name={confirmPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
                            size={24}
                            color="#aaa"
                        />
                    </TouchableOpacity>
                </View>

                {/* Mobile Number Input */}
                <TextInput
                    style={[styles.input, mobileFocused && styles.inputFocused]}
                    placeholder="Mobile Number"
                    placeholderTextColor="#aaa"
                    maxLength={15} // keeping 15 to handle +91 prefix & international numbers too...
                    keyboardType="numeric"
                    value={mobile}
                    onChangeText={setMobile}
                    onFocus={() => setMobileFocused(true)}
                    onBlur={() => setMobileFocused(false)}
                />

                {/* Sign Up Button */}
                <TouchableOpacity style={styles.signUpButton} onPress={handleRegister}>
                    <Text style={styles.signUpButtonText}>Create account</Text>
                </TouchableOpacity>

                {/* Login Link */}
                <TouchableOpacity style={styles.loginButton}>
                    <Text style={styles.loginText}>
                        Already have an account? 
                    </Text>
                    <Text 
                        onPress={()=> navigation.goBack()}
                        style={styles.loginHighlight}>Log in</Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9f7f4',
    },
    scrollContainer: {
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: width * 0.05,
    },
    imagePlaceholder: {
        width: width ,
        height: height * 0.5,
       // borderRadius: 50,
        backgroundColor: '#D9D9D9',
        marginBottom: 30,
        marginTop:-85,
        borderBottomLeftRadius:50,
        borderBottomRightRadius:50,
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        color: '#333',
        marginTop: height * 0.02,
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
        padding: 8,
        fontSize: 16,
        color: '#000',
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#000',
        borderTopWidth:1,
        borderLeftWidth:1,
        borderRightWidth:3,
        borderBottomWidth:3,
    },
    inputFocused: {
        borderColor: 'black',
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 3,
        borderBottomWidth: 3,
      //  borderWidth: 1.5,
    },
    passwordContainer: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FCF7F1',
        borderRadius: 10,
        borderWidth: 1,
       // borderColor: '#ccc',
        marginBottom: 15,
        borderColor: '#000',
        borderTopWidth:1,
        borderLeftWidth:1,
        borderRightWidth:3,
        borderBottomWidth:3,
    },
    passwordInput: {
        flex: 1,
        padding: 8,
        fontSize: 16,
        color: '#333',
    },
    iconContainer: {
        paddingHorizontal: 15,
    },
    signUpButton: {
        backgroundColor: '#1C9E5E',
        paddingVertical: 14,
        paddingHorizontal: 32,
        borderRadius: 10,
        width: width * 0.9,
        alignItems: 'center',
        marginTop: 20,
    },
    signUpButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
    loginButton: {
        marginTop: 20,
        flexDirection: "row",
        marginBottom:10,
    },
    loginText: {
        fontSize: 14,
        color: '#666',
    },
    loginHighlight: {
        color: '#1C9E5E',
        fontWeight: '600',
        marginLeft: 10
    },
});

export default Register;
