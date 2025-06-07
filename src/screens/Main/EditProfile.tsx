import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  Modal,
  Platform,
  BackHandler,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../../redux/store';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {handleFormatDateToString, uploadImage} from '../../utils/functions';
import DropDownPicker from 'react-native-dropdown-picker';
import {apiCall} from '../../utils/api';
import {showToast} from '../../utils/error';
import {setUser} from '../../redux/slices/authSlice';
import ImagePicker from 'react-native-image-crop-picker';
import SpinningLoader from '../../components/ui/SpinningLoader';

const interestsOptions = [
  {value: 'All Professions', label: 'All Professions'},
  {value: 'Software Engineer', label: 'Software Engineer'},
  {value: 'Designer', label: 'Designer'},
  {value: 'Marketing', label: 'Marketing'},
];

export default function Editm({navigation}) {
  const dispatch = useDispatch();
  const curUser = useSelector((state: RootState) => state?.auth?.user);
  const token = useSelector((state: RootState) => state?.auth?.token) || '';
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
  const [showInterestInput, setShowInterestInput] = useState(false);
  const [newInterest, setNewInterest] = useState(null);
  const [interestInputModalVisible, setInterestInputModalVisible] =
    useState(false);
  const [isInterestOptionVisible, setIsInterestOptionVisible] = useState(false);
  const [imageUri, setImageUri] = useState<any>(null);
  const [coverImageUri, setCoverImageUri] = useState<any>(null);
  const [imageuploadLoading, setImageUploadLoading] = useState<any>(false);
  const [coverImageuploadLoading, setCoverImageUploadLoading] =
    useState<any>(false);
  const interestBackgroundColor = ['#FFD000', '#7542C9', '#1C9E5E', '#FF728C'];

  useEffect(() => {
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
    setCoverImageUri(curUser?.profileID?.coverPic || '');
  }, []);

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
  const handleAddInterest = () => {
    if (newInterest.trim() === ''||interestBackgroundColor.includes(newInterest)) {
        Alert.alert('Input Required', 'Please enter a valid interest.');
        return;
      }
      setInterests([...interests, newInterest]);
      setNewInterest('');
      setInterestInputModalVisible(false);
  };
  const handleEditProfile = async () => {
    if (
      !name ||
      !bio ||
      !gender ||
      !dateOfBirth ||
      !city ||
      !profession ||
      !company ||
      !interests ||
      !website
    ) {
      showToast('All fields are required');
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
      website: website,
    };

    try {
      const response = await apiCall('/profile/update', 'post', updatedData);
      if (response?.statusCode == 200) {
        showToast('Profile Updated Successfully');

        const userResponse = await apiCall('/auth/get_user', 'post', {
          userId: curUser?._id,
        });
        // change redux user data
        dispatch(setUser({user: userResponse?.data, token: token}));
        navigation.goBack();
      }
    } catch (error) {
      console.error('Error => ', error?.data || error?.message);
    }
  };
  const openGallery = (type: any) => {
    ImagePicker.openPicker({
      width: type == 'display' ? 300 : 1000,
      height: type == 'display' ? 300 : 400,
      cropping: type == 'display' ? true : false,
      cropperCircleOverlay: true,
      mediaType: 'photo',
    })
      .then(async image => {
        if (type == 'cover') setCoverImageUploadLoading(true);
        else setImageUploadLoading(true);

        const responseImage = await uploadImage(image, curUser?._id, token);
        if (responseImage?.statusCode == 201) {
          if (type == 'cover') setCoverImageUri(responseImage?.data?.url);
          else setImageUri(responseImage?.data?.url);
          var responseDP = {};
          if (type == 'cover')
            responseDP = await apiCall('/profile/update-cover', 'post', {
              coverPic: responseImage?.data?.url,
              userID: curUser?._id,
            });
          else
            responseDP = await apiCall('/profile/update-dp', 'post', {
              profilePic: responseImage?.data?.url,
              userID: curUser?._id,
            });

          if (responseDP?.statusCode == 200) {
            dispatch(setUser({user: responseDP?.data, token: token}));
            showToast('Image uploaded successfully');
            if (type == 'cover') setCoverImageUploadLoading(false);
            else setImageUploadLoading(false);
          } else {
            showToast('Image upload failed');
            if (type == 'cover') setCoverImageUploadLoading(false);
            else setImageUploadLoading(false);
          }
        } else {
          showToast('Image upload failed');
          if (type == 'cover') setCoverImageUploadLoading(false);
          else setImageUploadLoading(false);
        }
      })
      .catch(error => {
        console.error('Image Picker Error: ', error);
        if (type == 'cover') setCoverImageUploadLoading(false);
        else setImageUploadLoading(false);
      });
    if (type == 'cover') setCoverImageUploadLoading(false);
    else setImageUploadLoading(false);
  };

  if (name == '' && profession == '' && website == '') return null;
  else
    return (
      <ScrollView style={styles.container}>
        {/* TOP BAR */}
        <View style={styles.header}>
          <Text style={{fontSize: 20, fontWeight: '700', color: '#000'}}>
            Edit Profile
          </Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="close" size={24} color="#000" />
          </TouchableOpacity>
        </View>

        {/* COVER IMAGE SECTION */}
        <View style={styles.coverPictureContainer}>
                <View  style={styles.coverPictureInnerContainer}>
                    <Image 
                        source={{ uri: coverImageUri }} 
                        style={styles.coverPicture} 
                    />
                    <TouchableOpacity 
                        onPress={()=>openGallery("cover")}
                        style={styles.editCoverImageIcon}>
                        { !coverImageuploadLoading && <MaterialCommunityIcons name="camera" size={24} color="#fff" />}
                        { coverImageuploadLoading && <SpinningLoader />}
                    </TouchableOpacity>
                </View>
            </View>

        {/* PROFILE IMAGE SECTION */}
        <View style={styles.displayPictureContainer}>
          <View style={styles.displayPictureInnerContainer}>
            <Image source={{uri: imageUri}} style={styles.displayPicture} />
            {/* <TouchableOpacity 
                        onPress={()=>openGallery("display")}
                        style={styles.editImageIcon}>
                        { !imageuploadLoading && <MaterialCommunityIcons name="camera" size={24} color="#fff" />}
                        { imageuploadLoading && <SpinningLoader />}
                    </TouchableOpacity> */}
          </View>
          <TouchableOpacity onPress={() => openGallery('display')}>
            <Text style={{color: '#1C9E5E'}}>Change Profile Picture</Text>
            {imageuploadLoading && <SpinningLoader />}
          </TouchableOpacity>
        </View>

        {/* FIELDS EDIT SECTION */}
        <View style={styles.inputFieldsContainer}>
          {/* NAME FIELD */}
          <Text style={styles.inputFieldLabel}>Name</Text>
          <TextInput
            style={styles?.inputField}
            maxLength={100}
            placeholder="Your name..."
            placeholderTextColor={'#888'}
            value={name}
            onChangeText={e => setName(e)}
          />

          {/* PROFESSION FIELD */}
          <Text style={styles.inputFieldLabel}>Profession Title</Text>
          <TextInput
            style={styles?.inputField}
            maxLength={100}
            placeholder="Your profession..."
            placeholderTextColor={'#888'}
            value={profession}
            onChangeText={e => setProfession(e)}
          />

          {/* COMPANY FIELD */}
          <Text style={styles.inputFieldLabel}>Company</Text>
          <TextInput
            style={styles?.inputField}
            placeholder="Your company..."
            maxLength={100}
            placeholderTextColor={'#888'}
            value={company}
            onChangeText={e => setCompany(e)}
          />

          {/* DATE OF BIRTH FIELD */}
          <Text style={styles.inputFieldLabel}>Date Of Birth</Text>
          <TouchableOpacity style={styles?.inputField} onPress={showDatePicker}>
            <Text style={{color: '#000'}}>
              {handleFormatDateToString(dateOfBirth)}
            </Text>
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
            placeholderTextColor={'#888'}
            maxLength={200}
            value={website}
            onChangeText={e => setWebsite(e)}
          />

          {/* GENDER OPTION FIELD */}
          <Text style={styles.inputFieldLabel}>Gender</Text>
          <View style={styles.genderContainer}>
            <TouchableOpacity
              onPress={() => setGender('male')}
              style={
                gender.toLocaleLowerCase() == 'male'
                  ? styles.focusedGenderField
                  : styles.genderField
              }>
              <Text
                style={
                  gender.toLocaleLowerCase() == 'male'
                    ? styles.saveButtonText
                    : styles.cancelButtonText
                }>
                Male
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setGender('female')}
              style={
                gender.toLocaleLowerCase() == 'female'
                  ? styles.focusedGenderField
                  : styles.genderField
              }>
              <Text
                style={
                  gender.toLocaleLowerCase() == 'female'
                    ? styles.saveButtonText
                    : styles.cancelButtonText
                }>
                Female
              </Text>
            </TouchableOpacity>
          </View>

          {/* BIO FIELD */}
          <Text style={styles.inputFieldLabel}>Bio</Text>
          <TextInput
            style={styles?.inputField}
            placeholder="Your bio..."
            placeholderTextColor={'#888'}
            maxLength={500}
            value={bio}
            onChangeText={e => setBio(e)}
          />

          {/* CITY FIELD */}
          <Text style={styles.inputFieldLabel}>City</Text>
          <TextInput
            style={styles?.inputField}
            placeholder="Your city..."
            maxLength={100}
            placeholderTextColor={'#888'}
            value={city}
            onChangeText={e => setCity(e)}
          />

          {/* INTERESTS FIELD */}
          <Text style={styles.inputFieldLabel}>Interests</Text>
          {/* <DropDownPicker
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
                /> */}
          <View style={styles.interestContainer}>
            {interests?.map((interest, index) => (
              <View
                key={index}
                style={[
                  styles.interestField,
                  {
                    backgroundColor:
                      interestBackgroundColor[
                        index % interestBackgroundColor.length
                      ],
                  },
                ]}>
                <Text style={styles.interestFieldText}>{interest}</Text>
                <TouchableOpacity
                  onPress={() => {
                    const newInterests = [...interests];
                    newInterests.splice(index, 1);
                    setInterests(newInterests);
                  }}>
                  <MaterialCommunityIcons name="close" size={24} color="#000" />
                </TouchableOpacity>
              </View>
            ))}
          
              <TouchableOpacity
                onPress={() => setInterestInputModalVisible(true)}
                style={styles.interestField}>
                <Text style={styles.interestFieldText}>Add +</Text>
              </TouchableOpacity>
              <Modal
              animationType="fade"
              transparent={true}
              visible={interestInputModalVisible}
              onRequestClose={() => setInterestInputModalVisible(false)}>
              <View style={styles.modalOverlay}>
                <View style={styles.modalContainer}>
                  <Text style={styles.modalTitle}>Enter New Interest</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="e.g., Software engineer"
                    placeholderTextColor='gray'
                    value={newInterest}
                    onChangeText={setNewInterest}
                  />
                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      style={styles.modalButton}
                      onPress={handleAddInterest}>
                      <Text style={{ color: 'white' }}>Add</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modalButton, { backgroundColor: '#aaa' }]}
                      onPress={() => {
                        setInterestInputModalVisible(false);
                        setNewInterest('');
                      }}>
                      <Text style={{ color: 'white' }}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
          
          </View>
        </View>

        {/* BOTTOM BUTTONS */}
        <View style={styles.bottomButtonContainer}>
          <TouchableOpacity
            onPress={() => {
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
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    padding: 15,
  },
  displayPictureContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  displayPictureInnerContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: 130,
    height: 130,
    borderRadius: 100,
  },
  displayPicture: {
    width: 130,
    height: 130,
    borderRadius: 20,
    backgroundColor: '#ccc',
  },
  coverPictureContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginBottom: 30,
  },
  coverPictureInnerContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: 150,
    borderRadius: 0,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  coverPicture: {
    width: '100%',
    height: 150,
    borderRadius: 0,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    backgroundColor: '#ccc',
    opacity: 0.5,
  },
  editCoverImageIcon: {
    position: 'absolute',
    top: '45%',
    bottom: '45%',
    right: '45%',
    left: '45%',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#D81B60',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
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
    width: '100%',
    padding: 20,
  },
  inputFieldLabel: {
    fontSize: 15,
    marginTop: 13,
    fontWeight: '600',
    color: '#000',
  },
  inputField: {
    width: '100%',
    marginHorizontal: 'auto',
    marginVertical: 5,
    height: 45,
    backgroundColor: '#FCF7F1',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#000',
    paddingVertical: 10,
    paddingHorizontal: 10,
    paddingLeft: 20,
    fontSize: 14,
    color: '#000',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 3,
    borderBottomWidth: 3,
  },
  bottomButtonContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    padding: 20,
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 5,
    height: 45,
    backgroundColor: '#FFF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#888',
  },
  saveButton: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 5,
    height: 45,
    backgroundColor: '#1C9E5E',
    borderRadius: 15,
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  saveButtonText: {
    fontSize: 16,
    color: '#FFF',
  },
  genderContainer: {
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
  },
  genderField: {
    flex: 1,
    marginVertical: 5,
    height: 40,
    backgroundColor: '#FFF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    paddingVertical: 5,
    fontSize: 14,
    color: '#000',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  focusedGenderField: {
    flex: 1,
    marginVertical: 5,
    height: 40,
    backgroundColor: '#1C9E5E',
    borderRadius: 15,
    paddingVertical: 5,
    fontSize: 14,
    color: '#FFF',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdown: {
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    color: '#000',
  },
  interestContainer: {
    borderColor: '#000',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 3,
    borderBottomWidth: 3,
    padding: 15,
    borderRadius: 10,
    width: '100%',
    minHeight: 100,
    backgroundColor: '#FCF7F1',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  interestField: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
    gap: 8,
  },
  interestFieldText: {
    color: '#000',
    fontSize: 14,
  },
  addInterestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1C9E5E',
  },
  addInterestText: {
    color: '#1C9E5E',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 30,
  },
  modalContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    marginBottom: 10,
    fontWeight: 'bold',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    color: '#000',
    paddingHorizontal: 10,
    marginBottom: 15,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    padding: 10,
    backgroundColor: '#4CAF50',
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },

});
