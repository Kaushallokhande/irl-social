import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Modal,
  Image,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FiltersModal from '../modals/FilterModal';
import { Routes } from '../../navigators/RouteNames';
import logo from '../../assets/irl-social.png';
import chatIcon from '../../assets/chat-icon.png'

const Topbar = ({
  navigation,
  currentScreen = 'home',
  setCurScreen,
  modalVisible,
  setModalVisible,
  inputSearch,
  setInputSearch,
}) => {
  if (
    currentScreen === 'chat' ||
    currentScreen === 'profile' ||
    currentScreen === 'wallet'
  )
    return null;
  return (
    <View
      style={{
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 10,
        paddingHorizontal: 5,
        backgroundColor: '#fff',
      }}>
      <View style={styles.logo}>
        <Image
          source={logo}
          style={styles.logoImage}
          resizeMode="contain"
        />
      </View>
      {currentScreen!=='home'&&(
      <View style={styles.searchInputContainer}>
        <MaterialCommunityIcons
          style={styles.searchIcon}
          name="magnify"
          size={24}
          color="#aaa"
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search"
          placeholderTextColor="#aaa"
          maxLength={100}
          value={inputSearch}
          onChangeText={text => setInputSearch(text)}
        />
      </View>)}
      {currentScreen === "home" && <View style={{flexDirection:'row', gap:10, alignItems:'center'}}>
        <TouchableOpacity
          onPress={async () => {
            navigation.navigate(Routes.main.AddPost);
          }}>
          <View style={styles.addIcon}>
            <MaterialCommunityIcons name="plus" size={25} color="#000" />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate(Routes.main.ChatListPage)}>
          <Image
            source={chatIcon}
            style={styles.chatIconImage}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>}
      {currentScreen === "network" && <View style={{flexDirection:'row', alignItems:'center'}}>
        <TouchableOpacity
          onPress={async () => {
            navigation.navigate(Routes.main.AddPost);
          }}>
          <View style={styles.addIcon}>
            <MaterialCommunityIcons name="plus" size={25} color="#000" />
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={styles.filterButton}>
          <MaterialCommunityIcons name="filter-outline" size={35} color="#000" />
        </TouchableOpacity>
      </View>}
      <FiltersModal
        modalVisible={modalVisible}
        setModalVisible={setModalVisible}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eaeaea',
  },
  logo: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 60,
    height: 30,
  },
  chatIconImage: {
    width: 40,
    height: 24,
    padding:4,
    marginRight:10
  },
  searchIcon: {
    position: 'absolute',
    left: 10,
    top: 8,
    zIndex: 1,
  },
  searchInputContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginHorizontal: 10,
    height: 42,
    backgroundColor: '#f1f1f1',
    borderRadius: 10,
    paddingVertical: 5,
    paddingHorizontal: 10,
    paddingLeft: 40,
    fontSize: 16,
    color: '#000',
  },
  searchInput: {
    flex: 1,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    height: 42,
    fontSize: 16,
    color: '#000',
  },
  filterButton: {
    height: 42,
    // backgroundColor: '#f1f1f1',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 5,
    borderRadius: 10,
    marginRight: 10,
  },
  filterBadge: {
    // position: 'absolute',
    backgroundColor: '#fff',
    borderRadius: 10,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 10,
    color: '#d81b60',
    fontWeight: '600',
  },
  addButton: {
    height: 42,
    marginRight: 10,
    backgroundColor: '#000',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 5,
  },
  iconButton: {
    height: 42,
    backgroundColor: '#f1f1f1',
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  addIcon: {
    //  backgroundColor: '#f1f1f1',
    borderRadius: 5,
    padding: 3,
    marginHorizontal: 10,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 3,
    borderBottomWidth: 3,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 18,
    color: '#aaa',
  },
});

export default Topbar;
