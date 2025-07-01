import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, TextInput, InteractionManager } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { useNavigation, useRoute } from '@react-navigation/native'
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { apiCall } from '../../utils/api';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MessageCard from '../../components/ui/MessageCard';
import { setChatData, setChatList } from '../../redux/slices/chatSlice';
import SpinningLoader from '../../components/ui/SpinningLoader';
import { showToast } from '../../utils/error';
import { getLocationUrl } from '../../utils/get_location';
import { useSocket } from '../../sockets/SocketContext';
import defaultUserImage from "../../assets/default_user.png";
import { Routes } from '../../navigators/RouteNames';
import { Keyboard } from 'react-native';
import EmojiSelector from 'react-native-emoji-selector';
export default function ChatPage() {
  const navigation = useNavigation();
  const { socket } = useSocket();
  const curUser = useSelector((state: RootState) => state?.auth?.user);
  const chatData = useSelector((state: RootState) => state.chat.chatData);
  const dispatch = useDispatch();
  const route = useRoute();
  const conversationID = route?.params?.conversationID || "";
  const [messageInput, setMessageInput] = useState("");
  const [messageToReply, setMessageToReply] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [locationSending, setLocationSending] = useState(false);
  const user = route?.params?.userData || "";
  const [MESSAGES, setMESSAGES] = useState<any>(chatData?.[conversationID] || []);
  const [messageLoading, setMessageLoading] = useState(true);
  const [showEmojiPicker, setShowEmojiPicker]=useState(false);
  const inputRef=useRef(null);
  const scrollViewRef = useRef(null);
  // console.log("user", user);
  

  useEffect(() => {
    if (MESSAGES?.length > 0) {
      setMessageLoading(false);
    }
  }, [MESSAGES]);

  useEffect(() => {
    if (!socket) return;

    socket.emit('joinChat', { chatId: conversationID });
    
    socket.on("newMessage", (newMessage) => {
      if(newMessage?.sender?._id === curUser?._id) return;
      const newMessageUpdated = { ...newMessage };
      newMessageUpdated.sender = newMessage?.sender?._id;
      
      dispatch(setChatData({ 
        chatData: { 
          ...chatData, 
          [conversationID]: [...MESSAGES, newMessageUpdated],
        } 
      }));

      // To update last messages of user in chat lists.
      fetchChatList();
    });

    return () => {
        socket.off('joinChat');
        socket.off('newMessage');
    };
  }, [socket]);
  
  useEffect(() => {
    if(!chatData)
      return;
    setMESSAGES(chatData?.[conversationID]);
  }, [chatData]);

  useEffect(() => {
      getChats();
  }, [curUser]);

  useEffect(() => {
    if( messageToReply!=null && selectedMessage!=null)
      setSelectedMessage(null);
  }, [messageToReply]);

  useEffect(() => {
    if( messageToReply!=null && selectedMessage!=null)
      setMessageToReply(null);
  }, [selectedMessage]);
  
  // useEffect(() => {
  //   if (scrollViewRef.current && MESSAGES && MESSAGES?.length > 0) {
  //     scrollViewRef.current.scrollToEnd({ animated: true }); // Scroll to bottom
  //   }
  // }, []);
  // useEffect(() => {
  //   if (scrollViewRef.current && MESSAGES && MESSAGES?.length > 0) {
  //     scrollViewRef.current.scrollToEnd({ animated: true }); // Scroll to bottom
  //   }
  // }, [MESSAGES]);
  useEffect(() => {
    if (scrollViewRef.current && MESSAGES && MESSAGES.length > 0) {
      InteractionManager.runAfterInteractions(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      });
    }
  }, [MESSAGES]);
  useEffect(() => {
    if (scrollViewRef.current) {
      InteractionManager.runAfterInteractions(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      });
    }
  }, []);

  const fetchChatList = async () => {
    try {
      const response = await apiCall('/chat/allchats', "post", { 
        userId: curUser?._id 
      });
      dispatch(setChatList({ chatList: response?.data }));
      
    } catch (error) {
      console.error('Error fetching chats:', error);
    }
  };

  const getChats = async () => {
    try {
        const response = await apiCall(`/message/chatmessage/chats/${conversationID}`, "post", { userId: curUser._id });
        if (response.statusCode === 200) {
          setMESSAGES(response?.data);
          dispatch(setChatData({ 
            chatData: { 
              ...chatData, 
              [conversationID]: response?.data 
            } 
          }));
        } else {
          setMessageLoading(false);
        }
    } catch (err) {
          setMessageLoading(false);
        console.error(err); 
    }
  }

  const handleDeleteMessage = async () => {
    setDeleteLoading(true);
    try {
        const response = await apiCall(
          `/message/${conversationID}/${selectedMessage?.id}?userId=${selectedMessage?.sender}`, 
          "delete"
        );
        if(response.statusCode == 200) {
          // Implement remove chat from local only, using redux
          getChats();
        }
    } catch (err) {
        console.error(err); 
    }
    setSelectedMessage(null);
    setDeleteLoading(false);
  }

  const handleSendLocation = async () => {
    if(locationSending) {
      return;
    }
    setLocationSending(true);
    const locationURL = await getLocationUrl();
    console.log("locationURL", locationURL);

    const tempNewMessage = {
      deleted: false, 
      id: Math.floor(1000000000 + Math.random() * 9000000000), 
      mediaUrl: [], 
      msg_text: locationURL, 
      msg_type: "location", 
      sender: curUser._id, 
      timestamp:new Date().toISOString(),
      msg_conversation_hash: conversationID
    }
    dispatch(setChatData({ 
      chatData: { 
        ...chatData, 
        [conversationID]: [...MESSAGES, tempNewMessage],
      } 
    }));
    setMESSAGES(prevMessages => [...prevMessages, tempNewMessage]);
    setMessageInput("");
    
    try {
      const response = await apiCall(`/message/${conversationID}`, "post", {
        chatId: conversationID,
        content: locationURL,
        type: "location",
        userId: curUser._id
      });
      if (response.statusCode === 201) {
        socket?.emit("sendMessage", response?.data);
      } else {
        showToast("Failed to send location");
        getChats();
      }
    } catch (err) {
      console.error(err);
      showToast("Error while sending location");
      getChats();
    }
    setLocationSending(false);
  }

  const handleSendMessage = async () => {
    if(messageInput?.length === 0) {
      showToast("Please enter a message");
      return;
    }

    // Temporarily adding messages to chat
    const tempNewMessage = {
      deleted: false, 
      id: Math.floor(1000000000 + Math.random() * 9000000000), 
      mediaUrl: [], 
      msg_text: messageInput, 
      msg_type: "message", 
      sender: curUser._id, 
      timestamp:new Date().toISOString(),
      msg_conversation_hash: conversationID
    }
    dispatch(setChatData({ 
      chatData: { 
        ...chatData, 
        [conversationID]: [...MESSAGES, tempNewMessage],
      } 
    }));
    setMESSAGES(prevMessages => [...prevMessages, tempNewMessage]);
    setMessageInput("");

    try {
      const response = await apiCall(`/message/${conversationID}`, "post", {
        chatId: conversationID,
        content: messageInput,
        type: "message",
        userId: curUser._id
      });
      if (response.statusCode === 201) {
        socket?.emit("sendMessage", response?.data);
      } else {
        showToast("Failed to send message");
        getChats();
      }
    } catch (err) {
      console.error(err);
      showToast("Error while sending message");
      getChats();
    }
  }

  const handleSendReplyToMessage = async () => {
    if(messageInput?.length === 0) {
      showToast("Please enter a message");
      return;
    }

    // Temporarily adding messages to chat
    const tempNewMessage = {
      deleted: false, 
      id: Math.floor(1000000000 + Math.random() * 9000000000), 
      mediaUrl: [], 
      msg_text: messageInput, 
      msg_type: "message", 
      sender: curUser._id, 
      timestamp: new Date().toISOString(),
      msg_reply_status: true, 
      msg_reply_text: messageToReply?.msg_text, 
      reply_mss: messageToReply?.id, 
      msg_reply_user_connectly_id: messageToReply?.sender,
      msg_conversation_hash: conversationID
    }
    setMessageInput("");
    setMessageToReply(null);
    dispatch(setChatData({ 
      chatData: { 
        ...chatData, 
        [conversationID]: [...MESSAGES, tempNewMessage],
      } 
    }));
    setMESSAGES(prevMessages => [...prevMessages, tempNewMessage]);

    try {
      const response = await apiCall(`/message/${conversationID}/${messageToReply?.id}`, "post", {
        content: messageInput,
        type: "message",
        userId: curUser._id
      });
      if (response.statusCode === 201) {
        socket?.emit("sendMessage", response?.data);
      } else {
        showToast("Failed to send message");
        getChats();
      }
    } catch (err) {
      console.error(err);
      showToast("Error while sending message");
      getChats();
    }
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={()=>navigation.navigate(Routes.main.Profile, {userID: user?.userID})}
          style={styles.innerHeader}>
          { user?.profilePic
              ? <Image 
                  source={{ uri: user?.profilePic }} 
                  style={{ width: 40, height: 40, borderRadius: 25 }} 
              />
              : <Image source={defaultUserImage} style={{ width: 40, height: 40, borderRadius: 25 }} />
          }
          <Text style={styles.name}>{user?.username}</Text>
        </TouchableOpacity>
        {/* <View style={{flex:1,alignItems:'flex-end'}}>
          <TouchableOpacity>
            <MaterialCommunityIcons name="dots-vertical" size={24} color="#000" />
          </TouchableOpacity>
          </View> */}
        <View style={{display: "flex", flexDirection: "row", gap: 20}}>
          { selectedMessage && !deleteLoading &&
            <TouchableOpacity 
              onPress={handleDeleteMessage}
              style={styles.reportButton}>
              <MaterialCommunityIcons name={"trash-can"} size={25} color="#fff" />
            </TouchableOpacity>
          }
          { selectedMessage && deleteLoading &&
            <TouchableOpacity
              style={styles.reportButton}>
              <SpinningLoader />
            </TouchableOpacity>
          }
        </View>
        
      </View>

      {/* Map messages here ! */}
      <ScrollView ref={scrollViewRef}>
        {MESSAGES && MESSAGES?.map((message) => (
          <View key={message._id}>
            <MessageCard 
              message={message} 
              messageToReply={messageToReply}
              setMessageToReply={setMessageToReply}
              selectedMessage={selectedMessage}
              setSelectedMessage={setSelectedMessage}
              partnerName={user?.username}
            />
          </View>
        ))}
      </ScrollView>

      { messageLoading && <View style={{height: 400}}><SpinningLoader color='#D81B60' /></View> }
      { !messageLoading && (!MESSAGES || MESSAGES.length == 0) && <View style={{height: 500, justifyContent: "center", alignItems: "center"}}><Text style={{color: "#888"}}>Start a conversation !</Text></View> }

      {/* Reply Detail Area */}
      { messageToReply && 
        <View style={styles.messageToReplyContainer}>
          <View style={{display: "flex", flexDirection: "column", maxWidth: "80%"}}>
            <Text style={styles.replyHeader}>Replying to:</Text>
            <Text style={styles.replyText}>{
              messageToReply?.msg_text?.length > 50 
                ? messageToReply?.msg_text?.substring(0, 50) + "..." 
                : messageToReply?.msg_text
            }</Text>
          </View>
          <TouchableOpacity 
            onPress={() => setMessageToReply(null)}
            style={styles.replyButton}>
            <MaterialCommunityIcons 
              name="close" 
              size={25} 
              color="#000" 
            />
          </TouchableOpacity>
        </View>
      }
      <View style={styles.messageInputContainer}>
        <TouchableOpacity onPress={()=>{
          Keyboard.dismiss();
          setShowEmojiPicker(!showEmojiPicker);
        }}><MaterialCommunityIcons name="emoticon-outline" size={30} color="#aaa" style={{ marginHorizontal: 5 }} /></TouchableOpacity>
        <TextInput
          style={styles.messageInput}
          placeholder="Type a message..."
          placeholderTextColor="#aaa"
          maxLength={500}
          value={messageInput}
          onChangeText={(text) => setMessageInput(text)}
          multiline={true}
          onFocus={() => setShowEmojiPicker(false)}
        />
        <TouchableOpacity style={styles.sendButton} onPress={ locationSending ? null : handleSendLocation}>
          { locationSending ? <SpinningLoader /> : <MaterialCommunityIcons name="map-marker" size={30} color="#fff" />}
        </TouchableOpacity>
        <TouchableOpacity style={styles.sendButton} onPress={ messageToReply ? handleSendReplyToMessage : handleSendMessage}>
        <MaterialCommunityIcons style={{transform:[{rotate:'-45deg'}]}}  name="send-circle-outline" size={30} color="white" />

        </TouchableOpacity>
      </View>
      {showEmojiPicker&&(
        <EmojiSelector onEmojiSelected={(emoji)=>
          setMessageInput((prev)=>prev+ emoji)
        }
        showSearchBar={false}
        showTabs={true}
        categories={['all']}
        columns={8}
        style={{height:250}}
        />
      )}
      
    </View>
  )
}

const styles = StyleSheet.create({
    container: {
      flex: 1,
      display: "flex",
      backgroundColor: "#FCF7F1",
      padding: 15,
      paddingBottom: 0
    },
    innerHeader: {
      display: "flex",
      flexDirection: "row",
      justifyContent: "flex-start",
      alignItems: "center",
      gap: 15,
    },
    header: {
      display: "flex",
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
      borderBottomWidth: 3,
      borderBottomColor: '#ddd',
      paddingBottom: 10,
      marginHorizontal: -15,
      paddingHorizontal: 15
    },
    messageToReplyContainer: {
      display: "flex", 
      flexDirection: "row", 
      justifyContent: "space-between", 
      alignItems: "center",
      padding: 10,
      backgroundColor: "#f1f1f1",
      borderRadius: 10,
      marginTop: 10
    },
    name: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#000"
    },
    replyHeader: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#000"
    },
    replyText: {
        fontSize: 14,
        color: "#888"
    },
    reportButton: {
        backgroundColor: "red",
        borderRadius: 12,
        padding: 5
    },
    messageInputContainer: {
      height: 50,
      display: "flex",
      backgroundColor:"#ffffff",
      flexDirection: "row",
      justifyContent: "flex-start",
      alignItems: "center",
      borderRadius: 10,
      borderTopWidth: 1,
      borderLeftWidth: 1,
      borderRightWidth: 2,
      borderBottomWidth: 2,
      marginBottom:8
    },
    messageInput: {
      flex: 1,
      display: "flex",
      flexDirection: "row",
      justifyContent: "flex-start",
      alignItems: "flex-start",
      height: 40,
      maxHeight: 100,
      borderRadius: 10,
      padding: 10,
      fontSize: 16,
      color: '#000',
     // backgroundColor: "#f1f1f1"
  },
  sendButton: {
      height: 40, 
      width: 40,
      backgroundColor: "#1C9E5E",
      borderRadius: 10,
      marginLeft: 10,
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
  },
  replyButton: {
      height: 40, 
      width: 40,
      backgroundColor: "#ccc",
      borderRadius: 10,
      marginLeft: 10,
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
  },
});