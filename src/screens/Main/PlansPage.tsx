import {
  View,
  Modal,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

import React, {useEffect, useState} from 'react';
import {useRoute} from '@react-navigation/native';
import {apiCall} from '../../utils/api';
import {showToast} from '../../utils/error';
import {useSelector} from 'react-redux';
import {RootState} from '../../redux/store';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DateTimePicker from '@react-native-community/datetimepicker';
import {Routes} from '../../navigators/RouteNames';
import {useFocusEffect} from '@react-navigation/native';
import {Picker} from '@react-native-picker/picker';

import {useCallback} from 'react';

export default function PlansPage({navigation}) {
  const route = useRoute();
  const userID = route?.params?.userID || '';
  const [plans, setPlans] = useState<any>(null);
  const curUser = useSelector((state: RootState) => state.auth.user);
  const isSelfPlans = userID == curUser?._id;
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [bookedSlot, setBookedSlot] = useState<number | null>(null);
  const [description, setDescription] = useState<string>('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [bookedDate, setBookedDate] = useState<Date | null>(null);
  const backgroundPLanColor = ['#FFD000', '#FF728C', '#7542C9'];
  console.log(curUser);

  const SLOT_TIME_OBJ_ARRAY = [
    {
      slot: 1,
      slot_text: '12:00 AM - 1:00 AM',
    },
    {
      slot: 2,
      slot_text: '1:00 AM - 2:00 AM',
    },
    {
      slot: 3,
      slot_text: '2:00 AM - 3:00 AM',
    },
    {
      slot: 4,
      slot_text: '3:00 AM - 4:00 AM',
    },
    {
      slot: 5,
      slot_text: '4:00 AM - 5:00 AM',
    },
    {
      slot: 6,
      slot_text: '5:00 AM - 6:00 AM',
    },
    {
      slot: 7,
      slot_text: '6:00 AM - 7:00 AM',
    },
    {
      slot: 8,
      slot_text: '7:00 AM - 8:00 AM',
    },
    {
      slot: 9,
      slot_text: '8:00 AM - 9:00 AM',
    },
    {
      slot: 10,
      slot_text: '9:00 AM - 10:00 AM',
    },
    {
      slot: 11,
      slot_text: '10:00 AM - 11:00 AM',
    },
    {
      slot: 12,
      slot_text: '11:00 AM - 12:00 PM',
    },
    {
      slot: 13,
      slot_text: '12:00 PM - 1:00 PM',
    },
    {
      slot: 14,
      slot_text: '1:00 PM - 2:00 PM',
    },
    {
      slot: 15,
      slot_text: '2:00 PM - 3:00 PM',
    },
    {
      slot: 16,
      slot_text: '3:00 PM - 4:00 PM',
    },
    {
      slot: 17,
      slot_text: '4:00 PM - 5:00 PM',
    },
    {
      slot: 18,
      slot_text: '5:00 PM - 6:00 PM',
    },
    {
      slot: 19,
      slot_text: '6:00 PM - 7:00 PM',
    },
    {
      slot: 20,
      slot_text: '7:00 PM - 8:00 PM',
    },
    {
      slot: 21,
      slot_text: '8:00 PM - 9:00 PM',
    },
    {
      slot: 22,
      slot_text: '9:00 PM - 10:00 PM',
    },
    {
      slot: 23,
      slot_text: '10:00 PM - 11:00 PM',
    },
    {
      slot: 24,
      slot_text: '11:00 PM - 12:00 AM',
    },
  ];

  useFocusEffect(
    useCallback(() => {
      if (userID && userID != '') fetchPlansOfUser();
    }, []),
  );

  const fetchPlansOfUser = async () => {
    try {
      const response = await apiCall(`/plan/user/${userID}`, 'get');
      if (response?.statusCode == 200) {
        setPlans(response?.data || []);
        return;
      }
      setPlans([]);
    } catch (error) {
      setPlans([]);
    }
  };
  const handleBookingRequest = async (selectedPlan,bookedSlot,description,bookedDate) => {
    console.log(selectedPlan,bookedSlot,description,bookedDate);
    console.log(curUser._id);
    if (!bookedDate || !bookedSlot || !description) {
      showToast('Please fill all the fields');
      return;
    }
    const data = {
      booking_plan: selectedPlan?._id,
      description: description,
      booking_date: new Date(),
      booking_slot: bookedSlot,
      booking_requester: curUser?._id,
      booking_reciever: selectedPlan?.userID,
      booking_slot_date: bookedDate,
    };
    try {
      const response = await apiCall('/book/', 'post', data);
      console.log("sd",response);
      if (response.statusCode == 201) {
        showToast('Booking request sent successfully');
        navigation.goBack();
      } else {
        showToast('Cannot send booking request');
      }
    } catch (error) {
      showToast('Error while sending booking request');
    }
  };
  const handleDeletePlan = async (id: any) => {
    try {
      const response = await apiCall(`/plan/${id}`, 'delete');
      if (response?.statusCode == 200) {
        fetchPlansOfUser();
        return;
      }
    } catch (error) {
      console.error('Error in deleting plans');
    }
  };

  function PlanBlock({plan, index}: {plan: any; index: number}) {
    return (
      <View
        style={[
          styles.planBlockContainer,
          {
            backgroundColor:
              backgroundPLanColor[index % backgroundPLanColor.length],
          },
        ]}>
        <Text style={styles.planNameText}>
          {plan?.planname || 'No Plan Name'}
        </Text>
        <Text style={styles.planDescText}>
          {plan?.description || 'No Description'}
        </Text>
        <Text style={styles.planPriceText}>̥₹ {plan?.price || '-'}</Text>
        <Text style={styles.avText}>Available Days</Text>
        {plan?.availableDays &&
          plan.availableDays.length > 0 &&
          plan.availableDays.map((day, index) => (
            <View
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                marginTop: 5,
              }}>
              <MaterialCommunityIcons name="circle" size={10} color="#000" />
              <Text key={index} style={styles.planAvEachDayText}>
                {day}
              </Text>
            </View>
          ))}
        {!isSelfPlans && (
          <View style={styles.bottomButtonContainer}>
            <TouchableOpacity
              onPress={() => {
                setSelectedPlan(plan);
                setModalVisible(true);
              }}
              style={styles.focusedPlanBottomButton}>
              <Text style={styles.focusedButtonText}>I need this one</Text>
            </TouchableOpacity>
          </View>
        )}
        {isSelfPlans && (
          <View style={styles.bottomButtonContainer}>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate(Routes.main.EditPlan, {plan, task: 'edit'});
              }}
              style={styles.planBottomButton}>
              <Text style={styles.buttonText}>Edit Plan</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleDeletePlan(plan?._id)}
              style={styles.planBottomButton}>
              <Text style={styles.buttonText}>Delete Plan</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  }

  if (plans == null)
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.ErrorText}>Loading...</Text>
      </View>
    );
  else if (plans?.length === 0)
    return (
      <>
        {/* <View style={styles.errorContainer}><Text style={styles.ErrorText}>No Plans</Text></View> */}
        <View style={styles.header}>
          <Text style={styles.headerText}>
            {isSelfPlans ? 'My' : `${plans[0]?.userID?.fullName}'s`} Plans
          </Text>
          {isSelfPlans && (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate(Routes.main.EditPlan, {task: 'create'})
              }
              style={styles.addPlanButton}>
              <MaterialCommunityIcons name="plus" size={25} color="#FFFFFF" />
              <Text style={styles.addPlanButtonText}>Add Plan</Text>
            </TouchableOpacity>
          )}
        </View>
      </>
    );
  else
    return (
      <ScrollView style={{backgroundColor: '#fff', flex: 1}}>
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.headerText}>
            {isSelfPlans ? 'My' : `${plans[0]?.userID?.fullName}'s`} Plans
          </Text>
          {isSelfPlans && (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate(Routes.main.EditPlan, {task: 'create'})
              }
              style={styles.addPlanButton}>
              <MaterialCommunityIcons name="plus" size={25} color="#FFFFFF" />
              <Text style={styles.addPlanButtonText}>Add Plan</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* PLANS SECTION */}
        {plans &&
          plans.length > 0 &&
          plans.map((plan, index) => (
            <PlanBlock plan={plan} index={index} key={plan._id} />
          ))}
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {selectedPlan?.planname || 'No Plan Name'}
                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <MaterialCommunityIcons name="close" size={24} color="#000" />
                </TouchableOpacity>
              </View>
              <Text style={styles.modalPrice}>₹{selectedPlan?.price}</Text>
              <View style={styles.inputContainer}>
                <View style={styles.inputRow}>
                  <TextInput
                    placeholder="Location"
                    placeholderTextColor="#666"
                    style={styles.input}
                  />
                  <MaterialCommunityIcons
                    style={{display: 'flex-end'}}
                    name="map-marker"
                    size={24}
                    color="#1C9E5E"
                  />
                </View>

                <View style={styles.inputRow}>
                  <TouchableOpacity
                    style={styles.inputDate}
                    onPress={() => setShowDatePicker(true)}>
                    <Text
                      style={{color: bookedDate ? '#000' : '#666', flex: 1}}>
                      {bookedDate
                        ? bookedDate.toDateString()
                        : 'Select Booking Date'}
                    </Text>
                    <MaterialCommunityIcons
                      name="calendar"
                      style='flex-end'
                      size={24}
                      color="#1C9E5E"
                    />
                  </TouchableOpacity>
                 
                </View>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={bookedSlot}
                    onValueChange={itemValue => setBookedSlot(itemValue)}
                    style={styles.picker}>
                    <Picker.Item label="Select Time Slot" value={null} />
                    {SLOT_TIME_OBJ_ARRAY.map(item => (
                      <Picker.Item
                        key={item.slot}
                        label={item.slot_text}
                        value={item.slot}
                      />
                    ))}
                  </Picker>
                </View>

                <TextInput
                  placeholder="Additional Note"
                  placeholderTextColor="#666"
                  multiline
                  value={description}
                  onChangeText={setDescription}
                  style={styles.noteInput}
                />
              </View>
              <TouchableOpacity
                style={styles.proceedButton}
                onPress={() => {
                  handleBookingRequest(selectedPlan, bookedSlot, description,bookedDate);
                  setModalVisible(false);
                  //   navigation.navigate(Routes.main.BookPlan, {
                  //     plan: selectedPlan,
                  //   });
                }}>
                <Text style={styles.proceedButtonText}>
                  Send a Booking Request
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        {showDatePicker && (
    <DateTimePicker
        value={bookedDate || new Date()}
        mode="date"
        display={Platform.OS === 'ios' ? 'spinner' : 'default'}
        onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
                setBookedDate(selectedDate);
            }
        }}
    />
)}

      </ScrollView>
    );
}

const styles = StyleSheet.create({
  header: {
    padding: 15,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '600',
  },
  errorContainer: {
    display: 'flex',
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ErrorText: {
    color: '#888',
    fontSize: 14,
    fontWeight: 'bold',
  },
  planBlockContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-around',
    marginHorizontal: 30,
    marginVertical: 10,
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  planNameText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '700',
  },
  planPriceText: {
    color: '#000',
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  planDescText: {
    color: '#888',
    fontSize: 16,
    fontWeight: '400',
  },
  avText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '500',
  },
  planAvEachDayText: {
    color: '#000',
    fontSize: 15,
    fontWeight: '500',
  },
  bottomButtonContainer: {
    display: 'flex',
    flexDirection: 'row',
    borderRadius: 15,
    gap: 10,
    marginTop: 10,
  },
  planBottomButton: {
    flex: 1,
    height: 40,
    borderRadius: 15,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    color: '#000',
  },
  focusedPlanBottomButton: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#ffff',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    color: '#fff',
    borderTopWidth: 1,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderLeftWidth: 1,
  },
  buttonText: {
    color: 'black',
  },
  focusedButtonText: {
    color: '#000',
  },
  addPlanButton: {
    display: 'flex',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#D81B60',
    borderRadius: 50,
    height: 40,
    width: 150,
  },
  addPlanButtonText: {
    color: '#FFF',
    fontSize: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFF',
    width: '100%',
    borderRadius: 20,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  modalPrice: {
    fontSize: 20,
    color: '#000',
    marginBottom: 20,
  },
  inputContainer: {
    gap: 15,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 15,
  },
  inputDate:{
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  input: {
    flex: 1,
    color: '#000',
    padding: 12,
  },
  noteInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 15,
    color: '#000',
    height: 150,
    textAlignVertical: 'top',
  },
  proceedButton: {
    backgroundColor: '#1C9E5E',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  proceedButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
    width: '100%',
    color: '#000',
  },
});
