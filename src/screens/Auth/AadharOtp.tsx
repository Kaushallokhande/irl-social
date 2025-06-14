import React, { useState, useRef,useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    KeyboardAvoidingView,
    ScrollView,
    Image,
    Platform,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '../../utils/error';
import { apiCall } from '../../utils/api';
import { useRoute } from '@react-navigation/native';
import  {useSelector}  from 'react-redux';
import { Routes } from '../../navigators/RouteNames';
import Aadhaar from '../../assets/Aadhar.png';
const { width, height } = Dimensions.get('window');

const AadhaarOtpVerification = ({navigation}) => {
    const route = useRoute();
    const { reference_id, access_token, email } = route.params;
 //   const currentUser = useSelector((state: RootState) => state.auth.user);
     console.log("email",email);
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [focusedIndex, setFocusedIndex] = useState(null);
    const [timeLeft, setTimeLeft] = useState<any>(60);
    const [lastOTPSentTime, setLastOTPSentTime] = useState<any>(null);
    
    const otpInputs = useRef([]);
    console.log(reference_id, access_token, email);
    useEffect(() => {
        if (lastOTPSentTime) {
            const interval = setInterval(() => {
                const timeLeft = Math.ceil((60000 - (Date.now() - lastOTPSentTime)) / 1000);
                
                if (timeLeft <= 0) {
                    clearInterval(interval);
                    setTimeLeft(0);
                } else {
                    setTimeLeft(timeLeft);
                }
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [lastOTPSentTime]);
    

    useEffect(()=>{
        if(lastOTPSentTime==null)
        setLastOTPSentTime(new Date());
    },[]);


    const handleOtpChange = (text, index) => {
        const newOtp = [...otp];
        newOtp[index] = text;

        setOtp(newOtp);

        if (text.length === 1 && index < otp.length - 1) {
            otpInputs.current[index + 1].focus();
        }
    };
    const handleResend = async () => {
        if ( timeLeft === 0 ) {
            const otpSent =  await handleEmailOTPSend(email, isforgotmail);
            if(!otpSent) return;
            setLastOTPSentTime(Date.now());
            setTimeLeft(60);
        } else {
            showToast(`You can resend after ${timeLeft} seconds`);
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
              console.log("verify response", response);
              
            if(response.statusCode === 200) {
                console.log("sucess");
              console.log(response.data);
              // Save aadhar details of users in DB for future use.
              if(response?.data?.data?.status == "VALID" && response?.data?.data?.reference_id == reference_id) {
                // Updating isAadharVerified in DB
                console.log("hey");
                const res =await apiCall('/auth/update_user_by_email', "post", { email: email, updates: { isAadharVerified: true } });
               
                showToast("Aadhar Verified successfully!");
                navigation.navigate(Routes.auth.Login);
              } else {
                console.log("failed");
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
                <Image source={Aadhaar} style={{margin:40}}>

                </Image>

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
                <View style={styles.resendContainer}>
                    {/* <TouchableOpacity>
                        <Text style={styles.editText}>Edit Number</Text>
                    </TouchableOpacity> */}
                    <Text style={styles.resendText}>I didn’t receive a code ? </Text>
                    <TouchableOpacity onPress={handleResend}>
                        <Text 
                            style={ 
                                ( timeLeft == 0 ) 
                                    ? styles.resendHighlight
                                    : styles.editText
                        }>{ timeLeft==0 ? "Resend" : `Resend in ${timeLeft} seconds`}</Text>
                    </TouchableOpacity>
                </View>

                {/* Verify Button */}
                <TouchableOpacity style={styles.verifyButton} onPress={handleVerify}>
                    <Text style={styles.verifyButtonText}>Proceed</Text>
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
        borderColor: '#000',
        borderRadius: 10,
        textAlign: 'center',
        fontSize: 18,
        color: '#000',
         marginHorizontal: 'auto',
        padding:4,
        backgroundColor: 'transparent',
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 3,
        borderBottomWidth: 3,
    },
    focusedOtpInput: {
        borderColor: '#1C9E5E',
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
        color: '#2147F2',
        fontWeight: '600',
    },
    
    verifyButton: {
        backgroundColor: '#1C9E5E',
        paddingVertical: 14,
        borderRadius: 10,
        width: width * 0.9,
        alignItems: 'center',
        marginTop: 20,
        position: 'absolute',
        bottom: height * 0.05,
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 3,
        borderBottomWidth: 3,
    },
    verifyButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default AadhaarOtpVerification;
