import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {useSelector} from 'react-redux';
import {RootState} from '../../redux/store'; // Adjust path as needed
import {apiCall} from '../../utils/api'; // Adjust path as needed
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {getSlotText} from '../../utils/slotUtils'; // Adjust path as needed
// import { showToast } from '../../utils/toast'; // Adjust path as needed

interface BookingPlan {
  _id: string;
  planname: string;
  price: number;
  // Add other plan properties if needed
}

interface BookingReceiver {
  _id: string;
  fullName: string;
  email?: string; // Optional, as per your controller
}

interface Booking {
  _id: string;
  booking_plan: BookingPlan;
  booking_reciever: BookingReceiver;
  booking_slot_date: string; // Assuming ISO date string
  booking_slot: number;
  description: string;
  status: 'Pending' | 'Accepted' | 'Rejected' | 'Completed' | 'Cancelled'; // Assuming these statuses
  createdAt: string;
  // Add other booking properties if needed
}

const BookingsByMeScreen = () => {
  const navigation = useNavigation();
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [visibleOtpId, setVisibleOtpId] = useState<string | null>(null);

  const [refreshing, setRefreshing] = useState<boolean>(false);

  const fetchBookingsByMe = async () => {
    if (!currentUser?._id) {
      setError('User not authenticated.');
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const response = await apiCall(
        `/book/bookings-by-me?userId=${currentUser._id}`,
        'get',
      );
      if (response && response.statusCode === 200) {
        setBookings(response.data || []);
      } else {
        setError(response?.message || 'Failed to fetch bookings.');
        setBookings([]); // Clear bookings on error
      }
    } catch (err: any) {
      console.error('Fetch Bookings Error:', err);
      setError(err.message || 'An unexpected error occurred.');
      setBookings([]); // Clear bookings on error
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchBookingsByMe();
    }, [currentUser?._id]),
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchBookingsByMe().finally(() => setRefreshing(false));
  }, [currentUser?._id]);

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
      case 'Pending':
        return '#FFA500'; // Orange
      case 'Accepted':
        return '#4CAF50'; // Green
      case 'Rejected':
        return '#F44336'; // Red
      case 'Completed':
        return '#2196F3'; // Blue
      case 'Cancelled':
        return '#757575'; // Grey
      default:
        return '#000000'; // Black
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    // Implement cancellation logic here
    // Example:
    // try {
    //   const response = await apiCall(`/book/cancel/${bookingId}`, 'patch'); // Or 'put' or 'post'
    //   if (response && response.statusCode === 200) {
    //     showToast('Booking cancelled successfully.');
    //     fetchBookingsByMe(); // Refresh the list
    //   } else {
    //     showToast(response?.message || 'Failed to cancel booking.');
    //   }
    // } catch (err) {
    //   showToast('Error cancelling booking.');
    // }
    // showToast(`Cancel booking ${bookingId} - (Implement API call)`);
  };

  const renderBookingItem = ({item}: {item: Booking}) => (
    <View style={styles.bookingCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.planName}>
          {item.booking_plan?.planname || 'N/A'}
        </Text>
        <Text style={[styles.statusText, {color: getStatusColor(item.status)}]}>
          {item.status}
        </Text>
      </View>

      <View style={styles.detailRow}>
        <MaterialCommunityIcons name="account-tie" size={18} color="#555" />
        <Text style={styles.detailText}>
          Booked with: {item.booking_reciever?.fullName || 'N/A'}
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

      {(item.booking_status === 'pending' ||
        item.booking_status === 'accepted') && new Date(item?.booking_slot_date) >= new Date() && (
        <>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => handleCancelBooking(item._id)}>
            <Text style={styles.cancelButtonText}>Cancel Booking</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.otpButton}
            onPress={() =>
              setVisibleOtpId(prev => (prev === item._id ? null : item._id))
            }>
            <Text style={styles.otpButtonText}>
              {visibleOtpId === item._id ? 'Hide OTP' : 'Show OTP'}
            </Text>
          </TouchableOpacity>

          {visibleOtpId === item._id &&
          new Date().toDateString() ===
            new Date(item.booking_slot_date).toDateString() ? (
            <View style={styles.otpContainer}>
              <Text style={styles.otpText}>{item?.booking_start_otp}</Text>
            </View>
          ) : visibleOtpId === item._id ? (
            <Text style={{color: 'red', marginTop: 10}}>
              OTP will be visible on the booking day.
            </Text>
          ) : null}
        </>
      )}
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1C9E5E" />
        <Text>Loading your bookings...</Text>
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
          onPress={fetchBookingsByMe}
          style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (bookings.length === 0) {
    return (
      <View style={styles.centered}>
        <MaterialCommunityIcons name="calendar-search" size={50} color="#ccc" />
        <Text style={styles.emptyText}>You haven't made any bookings yet.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  headerContainer: {
    backgroundColor: '#1C9E5E',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: require('react-native').Platform.OS === 'android' ? 25 : 15,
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
    // backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 3,
    borderBottomWidth: 3,
    //shadowColor: '#000',
    //  shadowOffset: { width: 0, height: 2 },
    //  shadowOpacity: 0.1,
    //  shadowRadius: 4,
    // elevation: 3,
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
  planName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flexShrink: 1, // Allow text to shrink if status is long
  },
  statusText: {
    fontSize: 14,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12, // Make it pill-shaped
    overflow: 'hidden', // For borderRadius on Text on Android
    color: '#fff', // Default, will be overridden by getStatusColor
    textAlign: 'center',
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
    flexShrink: 1, // Allow text to wrap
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
  cancelButton: {
    marginTop: 15,
    backgroundColor: '#D32F2F', // A shade of red
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: 'center',
    borderColor:'#000',
    borderTopWidth:1,
    borderLeftWidth:1,
    borderRightWidth:3,
    borderBottomWidth:3,
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  otpButton: {
    marginTop: 10,
    width: '100%',
    backgroundColor: '#1E88E5', 
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    alignSelf: 'flex-start',
    elevation: 2,
    borderColor:'#000',
    borderTopWidth:1,
    borderLeftWidth:1,
    borderRightWidth:3,
    borderBottomWidth:3,
  },

  otpButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  otpContainer: {
    marginTop: 10,
    padding: 12,
    backgroundColor: '#F1F8E9', // light greenish background
    borderRadius: 8,
    alignItems: 'center',
    alignSelf: 'flex-start',
  },

  otpText: {
    fontSize: 18,
    color: '#2E7D32', // dark green
    fontWeight: 'bold',
    letterSpacing: 2,
  },
});

export default BookingsByMeScreen;
