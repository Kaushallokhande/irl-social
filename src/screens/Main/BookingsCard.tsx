// import React, { useState } from 'react';
// import { FlatList } from 'react-native';

// const BookingsListPage = () => {
//     return(
//         <FlatList
//             data={bookings}
//             renderBooking={({ Booking }) => (
//                 <BookingCard
//                     booking={Booking}
//                     onPress={() => navigation.navigate('BookingDetails', { booking: Booking })}
//                 />
//             )}
//             keyExtractor={(Booking) => Booking.id.toString()}
//     )
// }
// export default BookingsListPage;

import React, {useState} from 'react';
import {View, Text, Image, StyleSheet, TouchableOpacity} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import defaultUserImage from '../../assets/default_user.png';
import {getSlotText} from '../../utils/slotUtils';
import Toast from 'react-native-toast-message';
const BookingsCard = ({Booking, BookingType, handleUpdateBookingStatus}) => {
  interface BookingPlan {
    _id: string;
    planname: string;
    price: number;
  }

  interface BookingRequesterProfile {
    _id: string;
    profilePic?: string;
  }
  interface BookingRecieverProfile {
    _id: string;
    profilePic?: string;
  }
  interface BookingReciever {
    _id: string;
    fullName: string;
    email?: string;
    profileID?: BookingRecieverProfile;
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
    booking_reciever: BookingReciever;
    booking_slot_date: string;
    booking_slot: number;
    description: string;
    status: 'pending' | 'accepted' | 'rejected' | 'Completed' | 'cancelled';
    createdAt: string;
  }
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
  return (
    <View style={styles.bookingCard}>
      <View style={styles.cardHeader}>
        <View style={styles.requesterInfo}>
          <Image
            source={
              {
                uri:
                  BookingType === 'BookingsForMe'
                    ? Booking.booking_requester?.profileID?.profilePic
                    : Booking.booking_reciever?.profileID?.profilePic,
              } || defaultUserImage
            }
            style={styles.profilePic}
          />

          <Text style={styles.requesterName}>
            {BookingType === 'BookingsByMe'
              ? Booking.booking_plan?.planname
              : Booking.booking_requester?.fullName || 'Unknown User'}
          </Text>
        </View>
      </View>
      {/* Booked with: {item.booking_reciever?.fullName || 'N/A'} */}
      <View style={styles.detailRow}>
        <MaterialCommunityIcons
          name="clipboard-text-outline"
          size={18}
          color="#555"
        />
        <Text style={styles.detailText}>
          {BookingType === 'BookingsByMe'
            ? `Booking request sent to ${Booking.booking_reciever?.fullName}`
            : `Plan: ${Booking.booking_plan?.planname}`}
        </Text>
      </View>

      <View style={styles.detailRow}>
        <MaterialCommunityIcons name="currency-inr" size={18} color="#555" />
        <Text style={styles.detailText}>
          Price: {Booking.booking_plan?.price?.toFixed(2) || 'N/A'}
        </Text>
      </View>

      <View style={styles.detailRow}>
        <MaterialCommunityIcons name="calendar-month" size={18} color="#555" />
        <Text style={styles.detailText}>
          Date: {formatDate(Booking.booking_slot_date)}
        </Text>
      </View>

      <View style={styles.detailRow}>
        <MaterialCommunityIcons
          name="clock-time-four-outline"
          size={18}
          color="#555"
        />
        <Text style={styles.detailText}>
          Slot: {getSlotText(Booking.booking_slot)}
        </Text>
      </View>

      {Booking.description && (
        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="text-short" size={18} color="#555" />
          <Text style={styles.detailText}>Note: {Booking.description}</Text>
        </View>
      )}

      <View style={styles.detailRow}>
        <MaterialCommunityIcons name="calendar-clock" size={18} color="#555" />
        <Text style={styles.detailText}>
          Requested on: {formatDate(Booking.createdAt)}
        </Text>
      </View>

      {Booking?.status === 'pending' && (
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity
            style={[styles.actionButton, styles.acceptButton]}
            onPress={() => handleUpdateBookingStatus(Booking?._id, 'accepted')}>
            <Text style={styles.actionButtonText}>Accept</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.rejectButton]}
            onPress={() => handleUpdateBookingStatus(Booking?._id, 'rejected')}>
            <Text style={styles.actionButtonText}>Reject</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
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
});
export default BookingsCard;
