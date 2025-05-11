import React, {useEffect, useState} from 'react';
import {View, StyleSheet} from 'react-native';
import Topbar from '../../components/ui/Topbar';
import Navbar from '../../components/ui/Navbar';
import NetworkPage from '../../components/screen_components/NetworkPage';
import HomePage from '../../components/screen_components/HomePage';
import {RootState} from '../../redux/store';
import {useSelector} from 'react-redux';
import ProfilePage from '../../components/screen_components/ProfilePage';
import UpdateCurrentUserReduxData from '../../components/utils/UpdateCurrentUserReduxData';
import ChatListPage from '../../components/screen_components/ChatListPage';
import WalletPage from '../../components/screen_components/WalletPage';
import SearchPage from '../../components/screen_components/SearchPage';
import NotificationPage from './NotificationPage';
import AddPost from '../Main/AddPost';
import SearchCategoryPage from '../../components/screen_components/SearchCategoryPage';

const AppLayout = ({navigation}) => {
  const token = useSelector((state: RootState) => state?.auth?.token);
  const curUser = useSelector((state: RootState) => state?.auth?.user);
  const [modalVisible, setModalVisible] = useState(false);
  const [inputSearch, setInputSearch] = useState('');
  const [curScreen, setCurScreen] = React.useState('home');
  console.log('curScreen', curScreen);

  useEffect(() => {
    if (inputSearch === '') setCurScreen('home');
    else setCurScreen('search');
  }, [inputSearch]);

  return (
    <View style={styles.container}>
      {/* top bar */}
      {curScreen !== 'home' && curScreen !== 'Alert' && (
        <Topbar
          navigation={navigation}
          currentScreen={curScreen}
          setCurScreen={setCurScreen}
          modalVisible={modalVisible}
          inputSearch={inputSearch}
          setModalVisible={setModalVisible}
          setInputSearch={setInputSearch}
        />
      )}
      {/* main content */}
      <View style={styles.content}>
        {curScreen === 'home' && <HomePage />}
        {curScreen === 'network' && <NetworkPage />}
        {/* {curScreen === 'network' && <SearchCategoryPage />} */}
        {curScreen === 'profile' && (
          <ProfilePage
            userData={curUser}
            profileData={curUser?.profileID}
            navigation={navigation}
          />
        )}
        {/* {curScreen === 'chat' && <ChatListPage />} */}
        {curScreen === 'wallet' && <WalletPage />}
        {/* {curScreen === 'AddPost' && <AddPost />} */}
        {curScreen === 'Alert' && <NotificationPage navigation={navigation} />}
        {curScreen === 'search' && <SearchPage inputSearch={inputSearch} />}
      </View>
      {/* navbar */}
      <Navbar currentScreen={curScreen} setCurScreen={setCurScreen} />
      {/* Load User Data if Not Present */}
      {!curUser && <UpdateCurrentUserReduxData />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f7f4',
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

export default AppLayout;
