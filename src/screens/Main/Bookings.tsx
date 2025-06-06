import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
  Image,
  ScrollView,
} from 'react-native';
import {useSelector} from 'react-redux';
import {RootState} from '../../redux/store';
import {apiCall} from '../../utils/api';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {getSlotText} from '../../utils/slotUtils';
import BookingsCard from './BookingsCard';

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
interface BookingReciever {
  _id: string;
  fullName: string;
  email?: string;
  profileID?: BookingRequesterProfile;
}
interface BookingRecieverProfile {
  _id: string;
  profilePic?: string;
}
interface BookingRequester {
  _id: string;
  fullName: string;
  email?: string;
  profileID?: BookingRequesterProfile;
}
interface Booking {
  _id: string;
  booking_plan: BookingPlan;
  booking_requester: BookingRequester;
  booking_reciever: BookingReciever;
  booking_slot_date: string;
  booking_slot: number;
  description: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  createdAt: string;
}
type BookingStatusFilter = 'All' | Booking['status'];
const showToast = (message: string) => {
  Toast.show({
    type: 'info',
    text1: message,
    position: 'top',
  });
};

const Bookings = ({BookingType}) => {
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [selectedStatus, setSelectedStatus] =
    useState<BookingStatusFilter>('pending');
  const statusFilters: BookingStatusFilter[] = [
    'pending',
    'accepted',
    'rejected',
    'completed',
    'cancelled',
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
    console.log('selectedstatus', selectedStatus);
    if (statusFilter !== 'All') {
      url += `&status=${selectedStatus}`;
    }

    try {
      const response = await apiCall(url, 'get');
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

  const fetchBookingsByMe = async () => {
    if (!currentUser?._id) {
      setError('User not authenticated.');
      setLoading(false);
      return;
    }
     let url = `/book/bookings-for-me?userId=${currentUser._id}`;
    console.log('selectedstatus', selectedStatus);
    if (statusFilters !== 'All') {
      url += `&status=${selectedStatus}`;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await apiCall(
       url,
        'get',
      );
      console.log('response', response.data);

      if (response && response.statusCode === 200) {
        setBookings(response.data || []);
      } else {
        setError(response?.message || 'Failed to fetch bookings.');
        setBookings([]);
      }
    } catch (err: any) {
      console.error('Fetch Bookings Error:', err);
      setError(err.message || 'An unexpected error occurred.');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };
  useFocusEffect(
    useCallback(() => {
      {
        BookingType === 'BookingsForMe'
          ? fetchBookingsForMe(selectedStatus)
          : fetchBookingsByMe();
      }
    }, [currentUser?._id, selectedStatus, BookingType]),
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    {
      BookingType === 'BookingsForMe'
        ? fetchBookingsForMe(selectedStatus)
        : fetchBookingsByMe(selectedStatus);
    }
    setRefreshing(false);
  }, [selectedStatus]);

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

  // const renderBookingItem = ({item}: {item: Booking}) => (
  //   <View style={styles.bookingCard}>
  //     <View style={styles.cardHeader}>
  //       <View style={styles.requesterInfo}>
  //         <Image
  //           source={
  //             {
  //               uri:
  //                 BookingType === 'BookingsForMe'
  //                   ? item.booking_requester?.profileID?.profilePic
  //                   : item.booking_reciever?.profileID?.profilePic,
  //             } || defaultUserImage
  //           }
  //           style={styles.profilePic}
  //         />
  //         <Text style={styles.requesterName}>
  //           {item.booking_requester?.fullName || 'Unknown User'}
  //         </Text>
  //       </View>
  //     </View>

  //     <View style={styles.detailRow}>
  //       <MaterialCommunityIcons
  //         name="clipboard-text-outline"
  //         size={18}
  //         color="#555"
  //       />
  //       <Text style={styles.detailText}>
  //         Plan: {item.booking_plan?.planname || 'N/A'}
  //       </Text>
  //     </View>

  //     <View style={styles.detailRow}>
  //       <MaterialCommunityIcons name="currency-inr" size={18} color="#555" />
  //       <Text style={styles.detailText}>
  //         Price: {item.booking_plan?.price?.toFixed(2) || 'N/A'}
  //       </Text>
  //     </View>

  //     <View style={styles.detailRow}>
  //       <MaterialCommunityIcons name="calendar-month" size={18} color="#555" />
  //       <Text style={styles.detailText}>
  //         Date: {formatDate(item.booking_slot_date)}
  //       </Text>
  //     </View>

  //     <View style={styles.detailRow}>
  //       <MaterialCommunityIcons
  //         name="clock-time-four-outline"
  //         size={18}
  //         color="#555"
  //       />
  //       <Text style={styles.detailText}>
  //         Slot: {getSlotText(item.booking_slot)}
  //       </Text>
  //     </View>

  //     {item.description && (
  //       <View style={styles.detailRow}>
  //         <MaterialCommunityIcons name="text-short" size={18} color="#555" />
  //         <Text style={styles.detailText}>Note: {item.description}</Text>
  //       </View>
  //     )}

  //     <View style={styles.detailRow}>
  //       <MaterialCommunityIcons name="calendar-clock" size={18} color="#555" />
  //       <Text style={styles.detailText}>
  //         Requested on: {formatDate(item.createdAt)}
  //       </Text>
  //     </View>

  //     {item?.status === 'pending' && (
  //       <View style={styles.actionButtonsContainer}>
  //         <TouchableOpacity
  //           style={[styles.actionButton, styles.acceptButton]}
  //           onPress={() => handleUpdateBookingStatus(item?._id, 'accepted')}>
  //           <Text style={styles.actionButtonText}>Accept</Text>
  //         </TouchableOpacity>
  //         <TouchableOpacity
  //           style={[styles.actionButton, styles.rejectButton]}
  //           onPress={() => handleUpdateBookingStatus(item?._id, 'rejected')}>
  //           <Text style={styles.actionButtonText}>Reject</Text>
  //         </TouchableOpacity>
  //       </View>
  //     )}
  //   </View>
  // );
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
          renderItem={({item}: {item: Booking}) => (
            <BookingsCard
              Booking={item}
              BookingType={BookingType}
              handleUpdateBookingStatus={handleUpdateBookingStatus}
            />
          )}
          //  renderItem={renderBookingItem}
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
    backgroundColor: '#F5F5F5',
  },
  headerContainer: {
    backgroundColor: '#1C9E5E',
    paddingHorizontal: 20,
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
  listContentContainer: {
    padding: 10,
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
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
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#CCC',
  },
  selectedStatusButton: {
    backgroundColor: '#1C9E5E',
    borderColor: '#1C9E5E',
  },
  statusButtonText: {
    fontSize: 14,
    color: '#555',
    fontWeight: '600',
  },
  selectedStatusButtonText: {
    color: '#FFFFFF',
  },
});
export default Bookings;
