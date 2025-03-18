import { View, Text, Image, StyleSheet, TouchableOpacity, TextInput, ScrollView, Platform, BackHandler } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from "react-redux";
import { RootState } from '../../redux/store';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { handleFormatDateToString, uploadImage } from '../../utils/functions';
import DropDownPicker from 'react-native-dropdown-picker';
import { apiCall } from '../../utils/api';
import { showToast } from '../../utils/error';
import { setUser } from '../../redux/slices/authSlice';
import { launchImageLibrary } from "react-native-image-picker";

const interestsOptions = [
    { value: "All Professions", label: "All Professions" },
    { value: "Software Engineer", label: "Software Engineer" },
    { value: "Designer", label: "Designer" },
    { value: "Marketing", label: "Marketing" },
];

export default function EditProfile({navigation}) {
    const dispatch = useDispatch();
    const curUser = useSelector((state: RootState) => state?.auth?.user);
    const token = useSelector((state: RootState) => state?.auth?.token) || "";
    const [name, setName] = useState('');
    const [dateOfBirth, setDateOfBirth] = useState(new Date());
    const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
    const [profession, setProfession] = useState('');
    const [company, setCompany] = useState('');
    const [website, setWebsite] = useState('');
    const [gender, setGender] = useState('');
    const [bio, setBio] = useState('');
    const [city, setCity] = useState('');
    const [interests, setInterests] = useState([]);
    const [isInterestOptionVisible, setIsInterestOptionVisible] = useState(false);
    const [imageUri, setImageUri] = useState<any>(null);

    useEffect(()=>{
        setName(curUser?.username || '');
        setDateOfBirth(curUser?.profileID?.dob || new Date());
        setProfession(curUser?.profileID?.profession || '');
        setCompany(curUser?.profileID?.company || '');
        setGender(curUser?.profileID?.gender || '');
        setWebsite(curUser?.profileID?.website || '');
        setBio(curUser?.profileID?.bio || '');
        setCity(curUser?.profileID?.city || '');
        setInterests(curUser?.profileID?.interests || []);
        setImageUri(curUser?.profileID?.profilePic || '');
        console.log("curUser?.profileID?.profilePic", curUser?.profileID?.profilePic);
        
    },[]);

    const showDatePicker = () => {
        setDatePickerVisibility(true);
    };
    const hideDatePicker = () => {
    setDatePickerVisibility(false);
    };
    const handleConfirm = (date: Date) => {
    setDateOfBirth(date);
    hideDatePicker();
    };
    const handleEditProfile = async () => {
        if(!name || !bio || !gender || !dateOfBirth || !city || !profession || !company || !interests || !website)
        {
            showToast("All fields are required");
            return;
        }
        const updatedData = {
            // add image field to change
            username: name,
            userID: curUser?._id,
            bio: bio,
            gender: gender,
            dob: dateOfBirth,
            city: city,
            profession: profession,
            company: company,
            interests: interests,
            website: website
        };
        console.log("going object", updatedData);
        
        try {
            const response  = await apiCall("/profile/update", "post", updatedData);
            if(response?.statusCode==200)
            {
                showToast("Profile Updated Successfully");
                console.log("response.data ",response?.data);

                const userResponse  = await apiCall("/auth/get_user", "post", {userId: curUser?._id});
                console.log("userResponse ",userResponse);
                // change redux user data
                dispatch(setUser({ user: userResponse?.data, token: token }));
                navigation.goBack();
            }
        } catch (error) {
            console.error("Error => ", error?.data || error?.message)
        }
    };
    const openGallery = () => {
        const options = {
          mediaType: "photo",
          quality: 1,
        };
    
        launchImageLibrary(options, async (response) => {
          if (response.didCancel) {
            console.log("User cancelled image picker");
          } else if (response.errorMessage) {
            console.log("Image Picker Error: ", response.errorMessage);
          } else {
            console.log("hey", response.assets[0]);
            
            const responseImage = await uploadImage(response.assets[0], curUser?._id, token);
            if(responseImage?.statusCode==201) {
                setImageUri(responseImage?.data?.url);
                const responseDP  = await apiCall("/profile/update-dp", "post", { profilePic: responseImage?.data?.url, userID: curUser?._id });
                if(responseDP?.statusCode==200) {
                    console.log("response.data ",responseDP?.data);
                    dispatch(setUser({ user: responseDP?.data, token: token }));
                    showToast("Image uploaded successfully");
                } else {
                    showToast("Image upload failed");
                }
            } else {
                showToast("Image upload failed");
            }
          }
        });
    };
    
    if(name=='' && profession=='' && website=='')
        return null;
    else
    return (
        <ScrollView style={styles.container}>
            {/* TOP BAR */}
            <View style={styles.header}>
                <Text style={{ fontSize: 20, fontWeight: "700", color: "#000" }}>
                    Edit Profile
                </Text>
            </View>

            {/* PROFILE IMAGE SECTION */}
            <View style={styles.displayPictureContainer}>
                <View  style={styles.displayPictureInnerContainer}>
                    <Image 
                        source={{ uri: imageUri }} 
                        style={styles.displayPicture} 
                    />
                    <TouchableOpacity 
                        onPress={openGallery}
                        style={styles.editImageIcon}>
                        <MaterialCommunityIcons name="camera" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* FIELDS EDIT SECTION */}  
            <View style={styles.inputFieldsContainer}>

                {/* NAME FIELD */}
                <Text style={styles.inputFieldLabel}>Name</Text>
                <TextInput 
                    style={styles?.inputField}
                    maxLength={100}
                    placeholder="Your name..."
                    placeholderTextColor={"#888"}
                    value={name}
                    onChangeText={(e)=>setName(e)}
                />

                {/* PROFESSION FIELD */}
                <Text style={styles.inputFieldLabel}>Profession Title</Text>
                <TextInput 
                    style={styles?.inputField}
                    maxLength={100}
                    placeholder="Your profession..."
                    placeholderTextColor={"#888"}
                    value={profession}
                    onChangeText={(e)=>setProfession(e)}
                />

                {/* COMPANY FIELD */}
                <Text style={styles.inputFieldLabel}>Company</Text>
                <TextInput 
                    style={styles?.inputField}
                    placeholder="Your company..."
                    maxLength={100}
                    placeholderTextColor={"#888"}
                    value={company}
                    onChangeText={(e)=>setCompany(e)}
                />

                {/* DATE OF BIRTH FIELD */}
                <Text style={styles.inputFieldLabel}>Date Of Birth</Text>
                <TouchableOpacity style={styles?.inputField} onPress={showDatePicker}>
                    <Text style={{color: "#000"}}>{handleFormatDateToString(dateOfBirth)}</Text>
                </TouchableOpacity>
                {isDatePickerVisible && (
                    <DateTimePickerModal
                        isVisible={isDatePickerVisible}
                        mode="date"
                        minimumDate={new Date(1900, 0, 1)}
                        maximumDate={new Date()}
                        onConfirm={handleConfirm}
                        onCancel={hideDatePicker}
                    />
                )}

                {/* WEBSITE FIELD */}
                <Text style={styles.inputFieldLabel}>Website</Text>
                <TextInput 
                    style={styles?.inputField}
                    placeholder="Your website..."
                    placeholderTextColor={"#888"}
                    maxLength={200}
                    value={website}
                    onChangeText={(e)=>setWebsite(e)}
                />

                {/* GENDER OPTION FIELD */}
                <Text style={styles.inputFieldLabel}>Gender</Text>
                <View style={styles.genderContainer}>
                    <TouchableOpacity 
                        onPress={()=> setGender("male")}
                        style={gender.toLocaleLowerCase()=="male" ? styles.focusedGenderField : styles.genderField}>
                        <Text 
                            style={gender.toLocaleLowerCase()=="male" 
                                ? styles.saveButtonText
                                : styles.cancelButtonText
                            }
                        >Male</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        onPress={()=> setGender("female")}
                        style={gender.toLocaleLowerCase()=="female" ? styles.focusedGenderField : styles.genderField}>
                        <Text 
                            style={gender.toLocaleLowerCase()=="female" 
                                ? styles.saveButtonText
                                : styles.cancelButtonText
                            }
                        >Female</Text>
                    </TouchableOpacity>
                </View>
                
                
                {/* BIO FIELD */}
                <Text style={styles.inputFieldLabel}>Bio</Text>
                <TextInput 
                    style={styles?.inputField}
                    placeholder="Your bio..."
                    placeholderTextColor={"#888"}
                    maxLength={500}
                    value={bio}
                    onChangeText={(e)=>setBio(e)}
                />

                {/* CITY FIELD */}
                <Text style={styles.inputFieldLabel}>City</Text>
                <TextInput 
                    style={styles?.inputField}
                    placeholder="Your city..."
                    maxLength={100}
                    placeholderTextColor={"#888"}
                    value={city}
                    onChangeText={(e)=>setCity(e)}
                />

                {/* INTERESTS FIELD */}
                <Text style={styles.inputFieldLabel}>Interests</Text>
                <DropDownPicker
                    open={isInterestOptionVisible}
                    value={interests || []} 
                    items={interestsOptions}
                    setOpen={setIsInterestOptionVisible}
                    setValue={(val) => {
                        const selectedCities = typeof val === "function" ? val(interests || []) : val;
                        setInterests(selectedCities);
                    }}
                    multiple={true}
                    mode="BADGE"  
                    placeholder="Select interests"
                    textStyle={{color: "#000"}}
                    style={styles?.inputField}
                />
            </View>

            {/* BOTTOM BUTTONS */}
            <View style={styles.bottomButtonContainer}>
                <TouchableOpacity 
                    onPress={()=> {
                        navigation.goBack(null);
                    }}
                    style={styles.cancelButton}>
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                    onPress={handleEditProfile}
                    style={styles.saveButton}>
                    <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    )
}


const styles= StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        display: 'flex',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        width: "100%",
        padding: 15,
    },
    displayPictureContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: "100%"
    },
    displayPictureInnerContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: 130,
        height: 130,
        borderRadius: 100
    },
    displayPicture: {
        width: 130,
        height: 130,
        borderRadius: 100,
        backgroundColor: "#ccc"
    },
    editImageIcon: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#D81B60',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    inputFieldsContainer: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        width: "100%",
        padding: 20
    },
    inputFieldLabel: {
        fontSize: 15,
        marginTop: 13,
        fontWeight: "600",
        color: "#000"
    },
    inputField: {
        width: "100%",
        marginHorizontal: "auto",
        marginVertical: 5,
        height: 45,
        backgroundColor: '#FFF',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: "#ccc",
        paddingVertical: 10,
        paddingHorizontal: 10,
        paddingLeft: 20,
        fontSize: 14,
        color: '#000',
    },
    bottomButtonContainer: {
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-around",
        width: "100%",
        padding: 20,
        gap: 10
    },
    cancelButton: {
        flex: 1,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        marginVertical: 5,
        height: 45,
        backgroundColor: '#FFF',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: "#ccc",
        paddingVertical: 10,
        paddingHorizontal: 10,
    },
    cancelButtonText: {
        fontSize: 16,
        color: '#888',
    },
    saveButton: {
        flex: 1,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        marginVertical: 5,
        height: 45,
        backgroundColor: '#D81B60',
        borderRadius: 15,
        paddingVertical: 10,
        paddingHorizontal: 10,
    },
    saveButtonText: {
        fontSize: 16,
        color: '#FFF',
    },
    genderContainer: {
        display: "flex",
        flexDirection: "row",
        gap: 10
    },
    genderField: {
        flex: 1,
        marginVertical: 5,
        height: 40,
        backgroundColor: '#FFF',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: "#ccc",
        paddingVertical: 5,
        fontSize: 14,
        color: '#000',
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
    },
    focusedGenderField: {
        flex: 1,
        marginVertical: 5,
        height: 40,
        backgroundColor: '#D81B60',
        borderRadius: 15,
        paddingVertical: 5,
        fontSize: 14,
        color: '#FFF',
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
    },
    dropdown: {
        marginBottom: 10,
        borderWidth: 1,
        borderColor: "#ddd",
        borderRadius: 8,
        color: "#000"
    },
});
