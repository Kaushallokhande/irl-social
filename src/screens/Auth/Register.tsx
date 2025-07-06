import React, {useState} from 'react';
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
  Image,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {showToast} from '../../utils/error';
import {apiCall} from '../../utils/api';
import {Routes} from '../../navigators/RouteNames';
import {handleEmailOTPSend} from '../../utils/functions';
import logo from '../../assets/logo.png';
import irlSocial from '../../assets/irl-social.png';
import registerLogo from '../../assets/registerLogo.png';
const {width, height} = Dimensions.get('window');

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
    if (!name || !email || !password || !mobile || !confirmPassword) {
      showToast('Please fill in all fields.');
      return;
    } else if (password != confirmPassword) {
      showToast('Passwords do not match.');
      return;
    }
    const handle = email.split('@')[0];

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      showToast('Please enter a valid 10-digit Indian mobile number');
      return;
    }
    const data = {
      fullName: name,
      handle: handle.toLowerCase(),
      email: email,
      mobile: `+91${mobile}`,
      password: password,
    };
    console.log('Your data to be registered = ', data);
    const response = await apiCall('/auth/register', 'post', data);
    console.log('register response = ', response);
    
    if (response?.success) {
      showToast('Registered Successfully.');
      const otpSent = await handleEmailOTPSend(email, false);
      if (otpSent)
        navigation.navigate(Routes.auth.Otp, {
          email: email,
          nextPath: Routes.auth.Aadhaar,
        });
      else showToast('Failed to send OTP. Try logging in later');
    } else {
      showToast(response?.message || "Unable to Sign Up. Try again later.");
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled">
        {/* <View style={[styles.imagePlaceholder]}>
                    <Image source={irlSocial} style={styles.imageContainer}  />
                    <View>
                        <Text style={{fontSize:25, fontWeight:'bold', color:'#000'}}>
                            
                                IRL
                        </Text>
                        <Text style={{fontSize:15,fontWeight:'bold',color:'#000'}}>
                            SOCIAL
                        </Text>
                    </View>
                </View> */}
        <View style={styles.imagePlaceholder}>
          <Image source={registerLogo} style={styles.imageContainer} />
          <View style={styles.textContainer}>
            <Text style={styles.titleText}>IRL</Text>
            <Text style={styles.subText}>SOCIAL</Text>
          </View>
        </View>
        {/* Title and Subtitle */}

        <Text style={styles.title}>Welcome to IRL Social</Text>
        <Text style={styles.subtitle}>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris
          finibus justo nisi.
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
        <View
          style={[
            styles.input,
            styles.mobileInputContainer,
            mobileFocused && styles.inputFocused,
          ]}>
          <Text style={styles.countryCode}>+91</Text>
          <TextInput
            style={styles.mobileNumberInput}
            placeholder="Enter 10-digit number"
            placeholderTextColor="#aaa"
            keyboardType="phone-pad"
            value={mobile}
            maxLength={10}
            onChangeText={text => {
              const cleaned = text.replace(/\D/g, '');
              if (cleaned.length <= 10) {
                setMobile(cleaned);
              }
            }}
            onFocus={() => setMobileFocused(true)}
            onBlur={() => setMobileFocused(false)}
          />
        </View>

        <View
          style={[
            styles.passwordContainer,
            passwordFocused && styles.inputFocused,
          ]}>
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
            }>
            <MaterialCommunityIcons
              name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={24}
              color="#aaa"
            />
          </TouchableOpacity>
        </View>

        {/* Confirm Password Input */}
        <View
          style={[
            styles.passwordContainer,
            confPasswordFocused && styles.inputFocused,
          ]}>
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
            }>
            <MaterialCommunityIcons
              name={confirmPasswordVisible ? 'eye-off-outline' : 'eye-outline'}
              size={24}
              color="#aaa"
            />
          </TouchableOpacity>
        </View>

        {/* Mobile Number Input */}

        {/* Sign Up Button */}
        <TouchableOpacity style={styles.signUpButton} onPress={handleRegister}>
          <Text style={styles.signUpButtonText}>Create account</Text>
        </TouchableOpacity>

        {/* Login Link */}
        <TouchableOpacity style={styles.loginButton}>
          <Text style={styles.loginText}>Already have an account?</Text>
          <Text
            onPress={() => navigation.navigate(Routes.auth.Login)}
            style={styles.loginHighlight}>
            Log in
          </Text>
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
  // imagePlaceholder: {
  //     // width: width ,
  //    // height: height * 0.5,
  //    // borderRadius: 50,
  //     //backgroundColor: '#D9D9D9',
  //    // width:100,
  //    width: '90%',
  //    display: 'flex',
  //   // height: height * 0.25,
  //    // marginBottom: 30,
  //    // marginTop:-85,
  //     // borderBottomLeftRadius:50,
  //     // borderBottomRightRadius:50,
  //     marginLeft:10,
  //     // justifyContent: 'center',
  //     // alignItems: 'center',
  //     // marginTop: -80, // Adjust this value to move the logo up
  //     // marginBottom: 20, // Adjust this value to move the title down
  // },
  // imageContainer:{
  //     width: '90%', // Adjusted to make the logo a bit smaller
  //     resizeMode: 'contain', // Ensures the logo scales proportionally
  //    /// height: undefined, // Automatically adjusts height based on aspect ratio
  // },
  imagePlaceholder: {
    flexDirection: 'row',
    alignItems: 'center',
    // backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    //  shadowColor: '#000',
    //   shadowOffset: { width: 0, height: 4 },
    // shadowOpacity: 0.1,
    // shadowRadius: 4,
    // elevation: 5,
    marginTop: 10,
  },
  imageContainer: {
    width: 100,
    height: 100,
    marginRight: 10,
    resizeMode: 'contain',
  },
  textContainer: {
    justifyContent: 'center',
  },
  titleText: {
    fontSize: 85,
    fontWeight: 'bold',
    color: '#0A0A23', // A rich navy-like black
    letterSpacing: 2,
    marginTop: -20,
  },
  subText: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#0A0A23',
    letterSpacing: 8,
    marginTop: -20,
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
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 3,
    borderBottomWidth: 3,
  },
  inputFocused: {
    borderColor: 'black',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 3,
    borderBottomWidth: 3,
    //  borderWidth: 1.5,
  },
  mobileInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
  },
  
  countryCode: {
    fontSize: 16,
    color: '#000',
    marginRight: 5,
  },
  
  mobileNumberInput: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    padding: 2,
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
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 3,
    borderBottomWidth: 3,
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
    flexDirection: 'row',
    marginBottom: 10,
  },
  loginText: {
    fontSize: 14,
    color: '#666',
  },
  loginHighlight: {
    color: '#1C9E5E',
    fontWeight: '600',
    marginLeft: 10,
  },
});

export default Register;
