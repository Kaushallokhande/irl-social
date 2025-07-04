import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
  Image,
  ScrollView,
  TextInput,
  Platform
} from 'react-native';
import {useSelector} from 'react-redux';
import {RootState} from '../../redux/store';
import {apiCall} from '../../utils/api';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {getSlotText} from '../../utils/slotUtils';

import Toast from 'react-native-toast-message';
import defaultUserImage from '../../assets/default_user.png';

interface BookingPlan {
  _id: string;
  planname: string;
  price: number;
}

interface BookingRequesterProfile {
  _id: string;
  profilePic?: string;
}

interface BookingRequester {
  _id: string;
  fullName: string;
  email?: string;
  profileID?: BookingRequesterProfile;
}
const showToast = (message: string) => {
  Toast.show({
    type: 'info',
    text1: message,
    position: 'top',
  });
};

interface Booking {
  _id: string;
  booking_plan: BookingPlan;
  booking_requester: BookingRequester;
  booking_slot_date: string;
  booking_slot: number;
  description: string;
  status: 'pending' | 'accepted' | 'rejected' | 'Completed' | 'cancelled';
  createdAt: string;
}

type BookingStatusFilter = 'All' | Booking['status'];

const BookingsForMeScreen = Booking => {
  const navigation = useNavigation();
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [otpMap, setOtpMap] = useState<{[bookingId: string]: string}>({});

  const [selectedStatus, setSelectedStatus] =
    useState<BookingStatusFilter>('pending'); // Default filter

  const statusFilters: BookingStatusFilter[] = [
    'pending',
    'accepted',
    'rejected',
    // 'completed',
    // 'cancelled',
    'All',
  ];

  const fetchBookingsForMe = async (statusFilter: BookingStatusFilter) => {
    if (!currentUser?._id) {
      setError('User not authenticated.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    let url = `/book/bookings-for-me?userId=${currentUser._id}`;
    if (statusFilter !== 'All') {
      url += `&status=${selectedStatus}`;
    }

    try {
      const response = await apiCall(url, 'get');
      console.log('response', response);
      
      if (response && response.statusCode === 200) {
        setBookings(response.data || []);
      } else {
        setError(response?.message || 'Failed to fetch bookings.');
        setBookings([]);
      }
    } catch (err: any) {
      console.error('Fetch Bookings For Me Error:', err);
      setError(err.message || 'An unexpected error occurred.');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };
  const handleOtpVerification = async (
    bookingId: string,
  ) => {
   
      try{
        console.log(otpMap[bookingId]);
        const response = await apiCall(`/book/verify-otp`, 'post', {
          id:bookingId,
          otp: otpMap[bookingId],
        });
      if(response.statusCode===200){
          alert('OTP verified successfully!');
          fetchBookingsForMe();
          setOtpMap('');
  
      try {
        const response = await apiCall(`/book/complete-booking`, 'post', {
          bookingId,
        });
        
        if (response && response.statusCode === 200) {
          alert('Booking marked as completed!');
          fetchBookingsForMe(); // Refresh bookings
          setOtpMap('');
        } else {
          alert('Failed to update booking status.');
        }
      }
       catch (error) {
        console.error('completed booking error', error);
        alert('Something went wrong.');
      }
    } else {
      alert('Invalid OTP. Please try again.');
    }
  } catch (error) {
    console.error('OTP verification error:', error);
    alert('Something went wrong.');
  }
}
  const handleOtpChange = (text: string, bookingId: string) => {
    setOtpMap(prev => ({...prev, [bookingId]: text}));
  };

  // Fetch bookings when screen focuses or selectedStatus changes
  useFocusEffect(
    useCallback(() => {
      fetchBookingsForMe(selectedStatus);
    }, [currentUser?._id, selectedStatus]),
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);

    fetchBookingsForMe(selectedStatus).finally(() => setRefreshing(false));
  }, [currentUser?._id, selectedStatus]);

  const handleStatusChange = (status: BookingStatusFilter) => {
    setSelectedStatus(status);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch (e) {
      return 'Invalid Date';
    }
  };

  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'pending':
        return '#FFA500';
      case 'accepted':
        return '#4CAF50';
      case 'rejected':
        return '#F44336';
      case 'completed':
        return '#2196F3';
      case 'cancelled':
        return '#757575';
      default:
    }
  };

  const handleUpdateBookingStatus = async (
    bookingId: string,
    newStatus: 'accepted' | 'rejected',
  ) => {
    console.log('Updating status for booking:', bookingId, 'to', newStatus);
    const originalBookings = [...bookings];
    setBookings(
      bookings.map(booking =>
        booking._id === bookingId ? {...booking, status: newStatus} : booking,
      ),
    );
    showToast(`Updating booking status to ${newStatus}...`);

    try {
      const response = await apiCall('/book/update-status/', 'post', {
        status: newStatus,
        id: bookingId,
      });

      if (response && response.statusCode === 200) {
        showToast(`Booking ${newStatus.toLowerCase()} successfully.`);
      } else {
        showToast(
          response?.message ||
            `Failed to update booking status to ${newStatus}.`,
        );
        setBookings(originalBookings);
      }
    } catch (err) {
      console.error('Update Booking Status Error:', err);
      showToast(`Error updating booking status to ${newStatus}.`);
      setBookings(originalBookings);
    }
  };
  console.log('bookings', bookings);
  const renderBookingItem = ({item}: {item: Booking}) => (
    <View style={styles.bookingCard}>
      <View style={styles.cardHeader}>
        <View style={styles.requesterInfo}>
          <Image
            source={
              item.booking_requester?.profileID?.profilePic
                ? {uri: item.booking_requester.profileID.profilePic}
                : defaultUserImage
            }
            style={styles.profilePic}
          />
          <Text style={styles.requesterName}>
            {item.booking_requester?.fullName || 'Unknown User'}
          </Text>
        </View>
      </View>

      <View style={styles.detailRow}>
        <MaterialCommunityIcons
          name="clipboard-text-outline"
          size={18}
          color="#555"
        />
        <Text style={styles.detailText}>
          Plan: {item.booking_plan?.planname || 'N/A'}
        </Text>
      </View>

      <View style={styles.detailRow}>
        <MaterialCommunityIcons name="currency-inr" size={18} color="#555" />
        <Text style={styles.detailText}>
          Price: {item.booking_plan?.price?.toFixed(2) || 'N/A'}
        </Text>
      </View>

      <View style={styles.detailRow}>
        <MaterialCommunityIcons name="calendar-month" size={18} color="#555" />
        <Text style={styles.detailText}>
          Date: {formatDate(item.booking_slot_date)}
        </Text>
      </View>

      <View style={styles.detailRow}>
        <MaterialCommunityIcons
          name="clock-time-four-outline"
          size={18}
          color="#555"
        />
        <Text style={styles.detailText}>
          Slot: {getSlotText(item.booking_slot)}
        </Text>
      </View>

      {item.description && (
        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="text-short" size={18} color="#555" />
          <Text style={styles.detailText}>Note: {item.description}</Text>
        </View>
      )}

      <View style={styles.detailRow}>
        <MaterialCommunityIcons name="calendar-clock" size={18} color="#555" />
        <Text style={styles.detailText}>
          Requested on: {formatDate(item.createdAt)}
        </Text>
      </View>

      {item?.booking_status === 'pending' && new Date(item?.booking_slot_date) > new Date() && (
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.acceptButton]}
            onPress={() => {
              handleUpdateBookingStatus(item?._id, 'accepted');
              setRefreshing(true);
              fetchBookingsForMe().finally(() => {
                setRefreshing(false);
              });
            }}>
            <Text style={styles.actionButtonText}>Accept</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.rejectButton]}
            onPress={() => handleUpdateBookingStatus(item?._id, 'rejected')}>
            <Text style={styles.actionButtonText}>Reject</Text>
          </TouchableOpacity>
        </View>
      )}
      {item?.booking_status === 'accepted' && (
        <>
          <TextInput
            style={styles.otpInput}
            placeholder="Enter OTP"
            placeholderTextColor='gray'
            keyboardType="numeric"
            maxLength={4}
            value={otpMap[item._id] || ''}
            onChangeText={text => handleOtpChange(text, item._id)}
          />

          <TouchableOpacity
            style={styles.verifyOtpButton}
            onPress={() =>
              handleOtpVerification(item?._id, item?.booking_start_otp)
            }>
            <Text style={styles.verifyOtpText}>Verify OTP</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1C9E5E" />
        <Text>Loading booking requests...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <MaterialCommunityIcons
          name="alert-circle-outline"
          size={50}
          color="red"
        />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          onPress={() => fetchBookingsForMe(selectedStatus)}
          style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.statusFilterContainer}>
        {statusFilters.map(status => (
          <TouchableOpacity
            key={status}
            style={[
              styles.statusButton,
              selectedStatus === status && styles.selectedStatusButton,
            ]}
            onPress={() => handleStatusChange(status)}>
            <Text
              style={[
                styles.statusButtonText,
                selectedStatus === status && styles.selectedStatusButtonText,
              ]}>
              {status}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {bookings.length === 0 ? (
        <View style={styles.centered}>
          <MaterialCommunityIcons
            name="calendar-search"
            size={50}
            color="#ccc"
          />
          <Text style={styles.emptyText}>
            {selectedStatus === 'All'
              ? 'No booking requests found.'
              : `No ${selectedStatus.toLowerCase()} booking requests found.`}
          </Text>
        </View>
      ) : (
        <FlatList
          data={bookings}
          renderItem={renderBookingItem}
          keyExtractor={item => item._id}
          contentContainerStyle={styles.listContentContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#1C9E5E']}
            />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    margin:-15,
  },
  headerContainer: {
    backgroundColor: '#1C9E5E',
    // paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: Platform.OS === 'android' ? 25 : 15, // Adjust for status bar on Android
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
    marginTop: 10,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginTop: 10,
  },
  // listContentContainer: {
  //   padding: 10,
  // },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    margin: 15,
    borderTopWidth:1,
    borderLeftWidth:1,
    borderRightWidth:3,
    borderBottomWidth:3,
    borderColor:'000',
    // shadowColor: '#000',
    // shadowOffset: {width: 0, height: 2},
    // shadowOpacity: 0.1,
    // shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
    paddingBottom: 10,
  },
  requesterInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    marginRight: 10, // Space between name and status
  },
  profilePic: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: 10,
  },
  requesterName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flexShrink: 1,
  },
  statusText: {
    fontSize: 13, // Slightly smaller for status pill
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
    color: '#fff',
    textAlign: 'center',
    minWidth: 80, // Give status a minimum width
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 15,
    color: '#444',
    marginLeft: 10,
    flexShrink: 1,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    paddingTop: 10,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
    borderColor:'#000',
    borderTopWidth:1,
    borderLeftWidth:1,
    borderRightWidth:3,
    borderBottomWidth:3,
  },
  acceptButton: {
    backgroundColor: '#4CAF50', // Green
  },
  rejectButton: {
    backgroundColor: '#F44336', // Red
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#1C9E5E',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  statusFilterContainer: {
    paddingVertical: 10,
    paddingHorizontal: 5,
    backgroundColor: '#E0E0E0', // Light grey background for filter bar
  },
  statusButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 5,
    borderWidth: 1,
    
    borderColor:'#000',
    borderTopWidth:1,
    borderLeftWidth:1,
    borderRightWidth:3,
    borderBottomWidth:3,
  },
  selectedStatusButton: {
    backgroundColor: '#1C9E5E',
    borderColor:'#000',
    borderTopWidth:1,
    borderLeftWidth:1,
    borderRightWidth:3,
    borderBottomWidth:3,
  },
  statusButtonText: {
    fontSize: 14,
    color: '#555',
    fontWeight: '600',
  },
  selectedStatusButtonText: {
    color: '#FFFFFF',
  },
  otpInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    color:'#000',
    padding: 10,
    marginTop: 10,
    width: '60%',
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
  },
  
  verifyOtpButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  
  verifyOtpText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  
});

export default BookingsForMeScreen;

// import {
//   View,
//   Text,
//   FlatList,
//   TouchableOpacity,
//   StyleSheet,
//   ActivityIndicator,
//   RefreshControl,
//   LayoutAnimation,
//   UIManager,
//   Platform,
//   ScrollView,
// } from 'react-native';
// import React, { useEffect, useState } from 'react';
// import { useSelector } from 'react-redux';
// import { RootState } from '../../redux/store';
// import { useNavigation } from '@react-navigation/native';
// import { apiCall } from '../../utils/api';
// import Toast from 'react-native-toast-message';

// if (Platform.OS === 'android') {
//   UIManager.setLayoutAnimationEnabledExperimental &&
//     UIManager.setLayoutAnimationEnabledExperimental(true);
// }

// const BookingsForMeScreen = () => {
//   const { user } = useSelector((state: RootState) => state.auth);
//   const navigation = useNavigation();
//   const [bookings, setBookings] = useState([]);
//   const [refreshing, setRefreshing] = useState(false);
//   const [updatingId, setUpdatingId] = useState<string | null>(null);
//   const [selectedStatus, setSelectedStatus] = useState('All');
//   const [lastUpdated, setLastUpdated] = useState<string | null>(null);

//   const statusFilters = ['All', 'pending', 'accepted', 'rejected'];

//   const fetchBookings = async () => {
//     setRefreshing(true);
//     try {
//       const res = await apiCall('GET', `/booking/for-me/${user?._id}`);
//       if (res?.status === 200) {
//         setBookings(res.data.bookings || []);
//         setLastUpdated(new Date().toLocaleTimeString());
//       }
//     } catch (error) {
//       console.error(error);
//     } finally {
//       setRefreshing(false);
//     }
//   };

//   const handleStatusChange = (status: string) => {
//     setSelectedStatus(status);
//   };

//   const filteredBookings =
//     selectedStatus === 'All'
//       ? bookings
//       : bookings.filter(b => b.status === selectedStatus);

//   const handleUpdateBookingStatus = async (bookingId: string, status: string) => {
//     try {
//       setUpdatingId(bookingId);
//       const res = await apiCall('PUT', `/booking/${bookingId}`, { status });
//       if (res?.status === 200) {
//         Toast.show({
//           type: 'success',
//           text1: `Booking ${status}!`,
//           position: 'bottom',
//         });

//         LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
//         setBookings(prev =>
//           prev.map(b =>
//             b._id === bookingId ? { ...b, status: status } : b
//           )
//         );
//       }
//     } catch (error) {
//       console.error(error);
//     } finally {
//       setUpdatingId(null);
//     }
//   };

//   useEffect(() => {
//     fetchBookings();
//   }, []);

//   const getStatusColor = (status: string) => {
//     switch (status) {
//       case 'pending':
//         return '#f0ad4e';
//       case 'accepted':
//         return '#5cb85c';
//       case 'rejected':
//         return '#d9534f';
//       default:
//         return '#ccc';
//     }
//   };

//   const renderBookingCard = ({ item }: { item: any }) => (
//     <View style={styles.bookingCard}>
//       <Text style={styles.bookingText}>Name: {item?.user?.name}</Text>
//       <Text style={styles.bookingText}>Date: {item.date}</Text>
//       <Text style={styles.bookingText}>Service: {item.serviceName}</Text>
//       <Text style={styles.bookingText}>Price: ₹{item.price}</Text>

//       <View style={styles.statusBadgeContainer}>
//         <Text style={[styles.statusText, { backgroundColor: getStatusColor(item.status) }]}>
//           {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
//         </Text>
//       </View>

//       {item.status === 'pending' && (
//         <View style={styles.buttonRow}>
//           <TouchableOpacity
//             style={[styles.statusButton, styles.acceptButton]}
//             onPress={() => handleUpdateBookingStatus(item._id, 'accepted')}
//             disabled={updatingId === item._id}
//           >
//             <Text style={styles.statusButtonText}>Accept</Text>
//           </TouchableOpacity>
//           <TouchableOpacity
//             style={[styles.statusButton, styles.rejectButton]}
//             onPress={() => handleUpdateBookingStatus(item._id, 'rejected')}
//             disabled={updatingId === item._id}
//           >
//             <Text style={styles.statusButtonText}>Reject</Text>
//           </TouchableOpacity>
//         </View>
//       )}
//     </View>
//   );

//   return (
//     <View style={styles.container}>
//       <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statusFilterContainer}>
//         {statusFilters.map(status => (
//           <TouchableOpacity
//             key={status}
//             style={[
//               styles.filterButton,
//               selectedStatus === status && styles.activeFilter,
//             ]}
//             onPress={() => handleStatusChange(status)}
//           >
//             <Text
//               style={[
//                 styles.filterText,
//                 selectedStatus === status && styles.activeFilterText,
//               ]}
//             >
//               {status}
//             </Text>
//           </TouchableOpacity>
//         ))}
//       </ScrollView>

//       {lastUpdated && (
//         <Text style={styles.lastUpdatedText}>
//           Last updated: {lastUpdated}
//         </Text>
//       )}

//       <FlatList
//         data={filteredBookings}
//         keyExtractor={item => item._id}
//         renderItem={renderBookingCard}
//         contentContainerStyle={styles.list}
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={fetchBookings} />
//         }
//         ListEmptyComponent={
//           <Text style={styles.emptyText}>
//             {selectedStatus === 'All'
//               ? 'No booking requests received yet.'
//               : `No bookings found with status "${selectedStatus}".`}
//           </Text>
//         }
//       />
//       <Toast />
//     </View>
//   );
// };

// export default BookingsForMeScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#fff',
//     paddingHorizontal: 10,
//   },
//   statusFilterContainer: {
//     flexDirection: 'row',
//     marginVertical: 10,
//   },
//   filterButton: {
//     paddingVertical: 8,
//     paddingHorizontal: 16,
//     marginRight: 10,
//     borderRadius: 20,
//     backgroundColor: '#f0f0f0',
//   },
//   activeFilter: {
//     backgroundColor: '#007bff',
//   },
//   filterText: {
//     color: '#333',
//     fontWeight: '600',
//   },
//   activeFilterText: {
//     color: '#fff',
//   },
//   lastUpdatedText: {
//     fontSize: 12,
//     textAlign: 'center',
//     color: '#666',
//     marginBottom: 5,
//   },
//   bookingCard: {
//     backgroundColor: '#f9f9f9',
//     padding: 16,
//     marginVertical: 6,
//     borderRadius: 10,
//     position: 'relative',
//     elevation: 2,
//   },
//   bookingText: {
//     fontSize: 16,
//     marginBottom: 4,
//     color: '#333',
//   },
//   statusBadgeContainer: {
//     position: 'absolute',
//     right: 10,
//     top: 10,
//   },
//   statusText: {
//     color: '#fff',
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     borderRadius: 10,
//     fontSize: 12,
//     overflow: 'hidden',
//   },
//   buttonRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     marginTop: 10,
//   },
//   statusButton: {
//     padding: 10,
//     borderRadius: 8,
//     minWidth: 100,
//     alignItems: 'center',
//   },
//   acceptButton: {
//     backgroundColor: '#5cb85c',
//   },
//   rejectButton: {
//     backgroundColor: '#d9534f',
//   },
//   statusButtonText: {
//     color: '#fff',
//     fontWeight: 'bold',
//   },
//   emptyText: {
//     textAlign: 'center',
//     marginTop: 50,
//     fontSize: 16,
//     color: '#999',
//   },
//   list: {
//     paddingBottom: 20,
//   },
// });
