import {View, Text, StyleSheet, BackHandler} from 'react-native';
import React, {useEffect, useState} from 'react';
import SettingsOptions from '../../components/settings_components/SettingsOptions';
import {useNavigation} from '@react-navigation/native';
import HelpCenter from '../../components/settings_components/HelpCenter';
import TermsAndConditions from '../../components/settings_components/TermsAndConditions';
import PaymentPolicy from '../../components/settings_components/PaymentPolicy';
import Report from '../../components/settings_components/Report';
import Feedback from '../../components/settings_components/Feedback';
import {LogoutButton} from '../../components/utils/LogOut';

export default function Settings() {
  const navigation = useNavigation();
  const [currentPage, setCurrentPage] = useState(0);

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

  return (
    <>
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Settings</Text>
      </View>
      {currentPage == 0 && (
        <SettingsOptions
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
        />
      )}
      {currentPage == 1 && <Feedback />}
      {currentPage == 2 && <Report />}
      {currentPage == 3 && <HelpCenter />}
      {currentPage == 4 && <TermsAndConditions />}
      {currentPage == 5 && <PaymentPolicy />}
      
    </View>
   {currentPage==0&& <View style={styles.logoutButton,styles.header}>
    <LogoutButton />
  </View>}
  </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#fff',
    overflow: 'scroll',
  },
  header: {
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
  },
  headerText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
  },
  logoutButton:{
    width:'50%',

  }
});
