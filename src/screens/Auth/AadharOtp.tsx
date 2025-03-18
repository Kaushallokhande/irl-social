import React, { useState, useRef } from 'react';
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
import { useRoute } from '@react-navigation/native';
import { Routes } from '../../navigators/RouteNames';
const { width, height } = Dimensions.get('window');

const AadhaarOtpVerification = ({navigation}) => {
    const route = useRoute();
    const { reference_id, access_token, email } = route.params;
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [focusedIndex, setFocusedIndex] = useState(null);
    const otpInputs = useRef([]);
    console.log(reference_id, access_token, email);
    

    const handleOtpChange = (text, index) => {
        const newOtp = [...otp];
        newOtp[index] = text;

        setOtp(newOtp);

        if (text.length === 1 && index < otp.length - 1) {
            otpInputs.current[index + 1].focus();
        }
    };

    const handleKeyPress = ({ nativeEvent }, index) => {
        if (nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
            otpInputs.current[index - 1].focus();
        }
    };


    const handleVerify = async () => {
        const otpCode = otp.join('');
        if(otpCode.length !== 6) { 
            showToast("Please enter valid OTP."); 
            return; 
        }
        console.log('Verifying OTP', otpCode);
        try {
            const response = await apiCall('/auth/verify_aadhar_otp', "post", { 
              reference_id: reference_id, 
              otp: otpCode, 
              access_token: access_token });
            if(response.statusCode === 200) {
              console.log(response.data);
              // Save aadhar details of users in DB for future use.
              if(response?.data?.data?.status == "VALID" && response?.data?.data?.reference_id == reference_id) {
                // Updating isAadharVerified in DB
                const response  = await apiCall('/auth/update_user_by_email', "post", { email });
                showToast("Aadhar Verified successfully!");
                navigation.navigate(Routes.auth.Login);
              } else {
                showToast(response.message);
              }
            }
          } catch (error) {
            console.error(error);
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
                {/* Back Icon */}
                <TouchableOpacity 
                    onPress={()=>navigation.goBack()}
                    style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#000" />
                </TouchableOpacity>

                {/* Title and Subtitle */}
                <Text style={styles.title}>Verify your Aadhar</Text>
                <Text style={styles.subtitle}>
                    We’ve sent an SMS with an activation code to your phone number registered with your aadhar card
                </Text>

                {/* OTP Input */}
                <View style={styles.otpContainer}>
                    {otp.map((digit, index) => (
                        <TextInput
                            key={index}
                            style={[
                                styles.otpInput,
                                (focusedIndex === index || otp[index] !== '') && styles.focusedOtpInput,
                            ]}
                            keyboardType="numeric"
                            maxLength={1}
                            value={digit}
                            onChangeText={(text) => handleOtpChange(text, index)}
                            ref={(ref) => (otpInputs.current[index] = ref)}
                            onFocus={() => setFocusedIndex(index)}
                            onBlur={() => setFocusedIndex(null)}
                            onKeyPress={(event) => handleKeyPress(event, index)}
                            autoFocus={index === 0}
                        />
                    ))}
                </View>

                {/* Verify Button */}
                <TouchableOpacity style={styles.verifyButton} onPress={handleVerify}>
                    <Text style={styles.verifyButtonText}>Verify</Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    scrollContainer: {
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: width * 0.05,
    },
    backButton: {
        position: 'absolute',
        top: 40,
        left: 20,
    },
    title: {
        fontSize: 32,
        textAlign: 'center',
        fontWeight: '600',
        color: '#000',
        marginBottom: 10,
        marginTop: 40,
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 30,
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '90%',
        marginBottom: 20,
    },
    otpInput: {
        width: 50,
        height: 50,
        borderWidth: 1.5,
        borderColor: '#ccc',
        borderRadius: 10,
        textAlign: 'center',
        fontSize: 18,
        color: '#000',
        backgroundColor: 'transparent',
    },
    focusedOtpInput: {
        borderColor: '#d81b60',
        borderWidth: 2,
    },
    resendContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 30,
    },
    editText: {
        fontSize: 14,
        color: '#000',
        fontWeight: '600',
        marginRight: 5,
    },
    resendText: {
        fontSize: 14,
        color: '#666',
    },
    resendHighlight: {
        fontSize: 14,
        color: '#d81b60',
        fontWeight: '600',
    },
    verifyButton: {
        backgroundColor: '#d81b60',
        paddingVertical: 14,
        borderRadius: 10,
        width: width * 0.9,
        alignItems: 'center',
        marginTop: 20,
        position: 'absolute',
        bottom: height * 0.05,
    },
    verifyButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default AadhaarOtpVerification;
