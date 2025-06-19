
import {
  View,
  Text,
  StyleSheet,
  BackHandler,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import SettingsOptions from '../../components/settings_components/SettingsOptions';
import { useNavigation } from '@react-navigation/native';
import HelpCenter from '../../components/settings_components/HelpCenter';
import TermsAndConditions from '../../components/settings_components/TermsAndConditions';
import PaymentPolicy from '../../components/settings_components/PaymentPolicy';
import Report from '../../components/settings_components/Report';
import Feedback from '../../components/settings_components/Feedback';
import { LogoutButton } from '../../components/utils/LogOut';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import BookingsByMe from './BookingsByMe';
import BookingsForMe from './BookingsForMe';
import Bookings from './Bookings';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { Routes } from '../../navigators/RouteNames';
import defaultUserImage from '../../assets/default_user.png';

const { width } = Dimensions.get('window');

export default function Settings() {
  const navigation = useNavigation();
  const [currentPage, setCurrentPage] = useState(0);
  const user = useSelector((state: RootState) => state.auth.user);
  const profile = user?.profileID;

  useEffect(() => {
    const backAction = () => {
      if (currentPage > 0) {
        setCurrentPage(0);
        return true;
      } else {
        navigation.goBack();
        return true;
      }
    };
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove();
  }, [currentPage]);

  const settingsOptions = [
    // {
    //   id: 'appearance',
    //   title: 'Appearance',
    //   icon: 'palette',
    //   color: '#1C9E5E',
    //   onPress: () => setCurrentPage(7),
    // },
    // {
    //   id: 'saved',
    //   title: 'Saved Posts',
    //   icon: 'bookmark-outline',
    //   color: '#7542C9',
    //   onPress: () => setCurrentPage(8),
    // },
    {
      id:'booking by me',
      icon:'book-open',
      title: 'Bookings by me',
      color: '#000',
      onPress: () => setCurrentPage(9),

    },
    {
      id: 'booking for me',
      title: 'Bookings for me',
      icon: 'book-open-variant',
      color: '#000',
      onPress:()=> setCurrentPage(10),
    },
  ];

  const supportOptions = [
    {
      id: 'feedback',
      title: 'Send Feedback',
      icon: 'message-text',
      onPress: () => setCurrentPage(1),
    },
    {
      id: 'report',
      title: 'Report a Problem',
      icon: 'alert-circle',
      onPress: () => setCurrentPage(2),
    },
    {
      id: 'help',
      title: 'Help Center',
      icon: 'help-circle',
      onPress: () => setCurrentPage(3),
    },
    {
      id: 'terms',
      title: 'Terms & Conditions',
      icon: 'file-document',
      onPress: () => setCurrentPage(4),
    },
    {
      id: 'payment',
      title: 'Payment Policy',
      icon: 'credit-card',
      onPress: () => setCurrentPage(5),
    },
    {
      id: 'about',
      title: 'About Us',
      icon: 'information',
      onPress: () => setCurrentPage(6),
    },
  ];

  if (currentPage !== 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setCurrentPage(0)}>
            <MaterialCommunityIcons name="arrow-left" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerText}>
            {currentPage === 1
              ? 'Feedback'
              : currentPage === 2
                ? 'Report'
                : currentPage === 3
                  ? 'Help Center'
                  : currentPage === 4
                    ? 'Terms & Conditions'
                    : currentPage === 5
                      ? 'Payment Policy'
                      : currentPage === 6
                        ? 'About Us'
                        : currentPage === 7
                          ? 'Appearance'
                          : currentPage === 8
                            ? 'Saved Posts'
                            :currentPage === 9
                              ? 'Bookings By Me'
                               : currentPage === 10
                                ? 'Bookings for me'
                                 : 'Settings'
                            }
          </Text>
          <View style={{ width: 24 }} />
        </View>
        <ScrollView style={styles.contentContainer}>
          {currentPage === 1 && <Feedback />}
          {currentPage === 2 && <Report />}
          {currentPage === 3 && <HelpCenter />}
          {currentPage === 4 && <TermsAndConditions />}
          {currentPage === 5 && <PaymentPolicy />}
          {/* {currentPage === 9 ? <Bookings BookingType="BookingsByMe"/>:currentPage===10? <Bookings BookingType="BookingsForMe"/> : <Bookings BookingType="BookingsByMe"/>} */}
          {currentPage === 9 && <BookingsByMe />}
          {currentPage === 10 && <BookingsForMe />}
        </ScrollView>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View
        style={{
          top: 10,
          left: 10,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 5,
          marginBottom: 10,
        }}>
        <TouchableOpacity style={{ padding: 4 }} onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={27} color="#000" />
        </TouchableOpacity>
      </View>
      {/* User Profile Section */}
      <View style={styles.profileSection}>
        <View style={styles.profileInfo}>
          {profile?.profilePic ? (
            <Image
              source={{ uri: profile?.profilePic }}
              style={styles.profileImage}
            />
          ) : (
            <Image source={defaultUserImage} style={styles?.profileImage} />
          )}
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.username || 'User'}</Text>
            <Text style={styles.userHandle}>@{user?.handle || 'handle'}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.editProfileButton}
          onPress={() => navigation.navigate(Routes.main.EditProfile)}>
          <Text style={styles.editProfileText}>Edit Profile</Text>
        </TouchableOpacity>
      </View>

      {/* Settings Grid */}
      <View style={styles.sectionTitle}>
        <Text style={styles.sectionTitleText}>Settings</Text>
      </View>
      <View style={styles.settingsGrid}>
        {settingsOptions.map(option => (
          <TouchableOpacity
            key={option.id}
            style={styles.gridItem}
            onPress={option.onPress}>
            <View
              style={[styles.iconContainer, { backgroundColor: option.color }]}>
              <MaterialCommunityIcons
                name={option.icon}
                size={24}
                color="#FFF"
              />
            </View>
            <Text style={styles.gridItemText}>{option.title}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Support & Info List */}
      <View style={styles.sectionTitle}>
        <Text style={styles.sectionTitleText}>Support & Info</Text>
      </View>
      <View style={styles.listContainer}>
        {supportOptions.map(option => (
          <TouchableOpacity
            key={option.id}
            style={styles.listItem}
            onPress={option.onPress}>
            <View style={styles.listItemLeft}>
              <MaterialCommunityIcons
                name={option.icon}
                size={22}
                color="#555"
              />
              <Text style={styles.listItemText}>{option.title}</Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color="#888"
            />
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout Button */}
      <View style={styles.logoutContainer}>
        <LogoutButton customStyle={styles.logoutButtonStyle} />
      </View>

      {/* Version Info */}
      <View style={styles.versionContainer}>
        <Text style={styles.versionText}>Version 0.1.0</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  contentContainer: {
    flex: 1,
    padding: 15,
  },
  profileSection: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 8,
    borderBottomColor: '#f5f5f5',
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  profileImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginRight: 15,
    borderWidth: 2,
    borderColor: '#d81b60',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  userHandle: {
    fontSize: 14,
    color: '#666',
  },
  editProfileButton: {
    backgroundColor: '#FCF7F1',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#000',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  editProfileText: {
    color: '#000',
    fontWeight: '500',
    fontSize: 14,
  },
  sectionTitle: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  sectionTitleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  settingsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 15,
  },
  gridItem: {
    width: (width - 40) / 2,
    padding: 10,
    alignItems: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#000',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  gridItemText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  listItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  listItemText: {
    fontSize: 15,
    color: '#333',
    marginLeft: 15,
  },
  logoutContainer: {
    padding: 20,
    alignItems: 'center',
  },
  logoutButtonStyle: {
    width: '100%',
    backgroundColor: '#FCF7F1',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d81b60',
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  versionContainer: {
    alignItems: 'center',
    paddingBottom: 30,
  },
  versionText: {
    fontSize: 12,
    color: '#888',
  },
});