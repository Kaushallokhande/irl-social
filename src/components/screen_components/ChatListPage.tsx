import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, RefreshControl  } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { apiCall } from '../../utils/api';
import ConversationCard from '../ui/ConversationCard';
import { setChatData, setChatList } from '../../redux/slices/chatSlice';
import { useSocket } from '../../sockets/SocketContext';
import { useFocusEffect } from '@react-navigation/native';

export default function ChatListPage({navigation}) {
  const { socket } = useSocket();
  const curUser = useSelector((state: RootState) => state?.auth?.user);
  const chatList = useSelector((state: RootState) => state?.chat?.chatList);
  // console.log("ChatListPage", chatList);
  const chatData = useSelector((state: RootState) => state?.chat?.chatData);
  const dispatch = useDispatch();
  const [chats, setChats] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if(chatList){
        setChats(chatList);
      }
    }, [chatList])
  );
  

  useEffect(() => {
    if (!socket) return;
    
    // Listen for messages to update last message of users in chat list.
    socket.on("newMessage", (newMessage) => {
      fetchChats();
    });

    return () => {
      socket.off('newMessage');
    };
  }, [socket]);

  useEffect(() => {
    fetchChats();
  }, [curUser]);

  const fetchChats = async () => {
    try {
      const response = await apiCall('/chat/allchats', "post", { 
        userId: curUser?._id 
      });
      setChats(response.data);
      
      dispatch(setChatList({ chatList: response?.data }));
    } catch (error) {
      console.error('Error fetching chats:', error);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchChats(); // Re-fetch search results
    setRefreshing(false);
  }, []); 

    return (
      <ScrollView 
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        style={styles.container}>
      
        <View style={styles.header}>
        <TouchableOpacity style={{padding: 4}} onPress={() => navigation.goBack()}>
              <MaterialCommunityIcons name="arrow-left" size={27} color="#000" />
            </TouchableOpacity>
          <View style={styles.searchInputContainer}>
            <MaterialCommunityIcons style={styles.searchIcon} name="magnify" size={24} color="#aaa" />
            <TextInput
                style={styles.searchInput}
                placeholder="Search names"
                placeholderTextColor="#aaa"
                maxLength={100}
                value={searchText}
                onChangeText={(text) => setSearchText(text)}
            />
          </View>
          {/* <TouchableOpacity style={{padding: 4}} onPress={() => navigation.goBack()}>
              <MaterialCommunityIcons name="edit" size={27} color="#000" />
            </TouchableOpacity> */}
        </View>

        { chats && chats?.map((conversation, index) => (
          <View key={index}>
            <ConversationCard
              conversation={conversation}
              searchText={searchText}
            />
          </View>
        ))}
      </ScrollView>
    )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#fff',
    padding: 15,
  },
  header: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  searchIcon: {
    position: 'absolute',
    left:10,
    top: 8,
    zIndex: 1,
  },
  searchInputContainer: {
      flex: 1,
      display: "flex",
      flexDirection: "row",
      justifyContent: "flex-start",
      alignItems: "center",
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
      display: "flex",
      flexDirection: "row",
      justifyContent: "flex-start",
      alignItems: "flex-start",
      height: 42,
      fontSize: 16,
      color: '#000',
  },
});