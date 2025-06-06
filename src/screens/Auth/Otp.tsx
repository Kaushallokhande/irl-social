import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Image,
    Dimensions,
    KeyboardAvoidingView,
    ScrollView,
    Platform,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {Routes} from '../../navigators/RouteNames';
import { useRoute } from '@react-navigation/native';
import { handleEmailOTPSend, handleEmailOTPVerification } from '../../utils/functions';
import { showToast } from '../../utils/error';
import background from '../../assets/VerifyPhoneNumber.png'

const { width, height } = Dimensions.get('window');

const OtpVerification = ({ navigation }) => {
    const route = useRoute();
    const email = route?.params?.email || null; // Compulsory
    const nextPath = route?.params?.nextPath || null; // Compulsory
    const isforgotmail = route?.params?.isforgotmail || false;
    const [otp, setOtp] = useState(['', '', '', '']);
    const [focusedIndex, setFocusedIndex] = useState(null);
    const otpInputs = useRef([]);
    const [lastOTPSentTime, setLastOTPSentTime] = useState<any>(null);
    const [timeLeft, setTimeLeft] = useState<any>(60);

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

    const handleKeyPress = ({ nativeEvent }, index) => {
        if (nativeEvent.key === 'Backspace' && otp[index] === '' && index > 0) {
            otpInputs.current[index - 1].focus();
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
    
    const handleVerify = async () => {
        const otpCode = otp.join('');
        const otpVerified = await handleEmailOTPVerification(email, otpCode);
        if(otpVerified) {
            navigation.navigate(nextPath, {email});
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
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}> 
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#000" />
                </TouchableOpacity>
                <Image source={background} style={{margin:40}}>

                </Image>

                {/* Title and Subtitle */}
                <Text style={styles.title}>Verify your Email</Text>
                { email && <Text style={styles.subtitle}>
                    We’ve sent an activation code to your email {email.slice(0, 3) + '...' + email.slice(-10)}
                </Text>}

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

                {/* Edit and Resend */}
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
        borderRadius: 10,
        textAlign: 'center',
        fontSize: 18,
        color:'#000',
       // color: '#000',
        backgroundColor: 'transparent',
        borderTopWidth:1,
        borderLeftWidth:1,
        borderRightWidth:3,
        borderBottomWidth:3,
        borderColor:'#000',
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
        borderLeftWidth:1,
        borderRightWidth:3,
        borderBottomWidth:3,
        borderColor:'#000',
    },
    verifyButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default OtpVerification;
