import React, { useRef } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import Swipeable from "react-native-gesture-handler/Swipeable";
import { RootState } from "../../redux/store";
import { useSelector } from "react-redux";
import { handleFormatDateToString } from "../../utils/functions";
import location from "../../assets/location.jpg";
import { Linking, Alert, Platform } from "react-native";
import { showToast } from "../../utils/error";

const MessageCard = ({ message, messageToReply, setMessageToReply, selectedMessage, setSelectedMessage, partnerName }) => {
  const swipeableRef = useRef(null);
  const curUser = useSelector((state: RootState) => state?.auth?.user);
  const isSelfMessage = message?.sender === curUser?._id;
  
  
  
  const renderRightActions = () => (
    <View style={styles.replyButton}>
      <Text style={styles.replyText}>Reply</Text>
    </View>
  );

  const handleSwipeRelease = (direction) => {
    if (direction === "right") {
      setMessageToReply(message);
    }
    if (swipeableRef.current) {
      swipeableRef.current.close();
    }
  };

  const openLocationOnMap = (url: string) => {
    if (!url) {
      showToast("Location URL is missing.");
      return;
    }
  
    Linking.openURL(url).catch((err) => {
      console.error("Error opening Google Maps:", err);
      showToast("Unable to open location")
    });
  };


  return (
    <Swipeable 
      ref={swipeableRef}
      renderRightActions={renderRightActions}
      onSwipeableWillOpen={()=>handleSwipeRelease("right")}
      >
        { message && message?.msg_type === "message" && !message?.msg_reply_status && 
          <TouchableOpacity
            activeOpacity={1}
            onLongPress={() => {
              if(message?.sender != curUser?._id) return;
              selectedMessage?.id === message?.id 
                ? setSelectedMessage(null) 
                : setSelectedMessage(message);
            }} 
            onPress={() => {
              if (selectedMessage?.id === message?.id) {
                setSelectedMessage(null);
              }
            }}
            style={isSelfMessage 
              ? selectedMessage?.id === message?.id 
                ? styles.selectedSelfCard 
                : styles.selfCard
              : selectedMessage?.id === message?.id 
                ? styles.selectedOthersCard 
                : styles.othersCard
            }
          >
            <Text style={styles.messageText}>{message.msg_text}</Text>
            <Text style={styles.timeStampText}>{handleFormatDateToString(message.timestamp)}</Text>
          </TouchableOpacity>
        }

        { message && message?.msg_type === "message" && message?.msg_reply_status && 
          <TouchableOpacity
            activeOpacity={1}
            onLongPress={() => {
              if(message?.sender != curUser?._id) return;
              selectedMessage?.id === message?.id 
                ? setSelectedMessage(null) 
                : setSelectedMessage(message);
            }} 
            onPress={() => {
              if (selectedMessage?.id === message?.id) {
                setSelectedMessage(null);
              }
            }}
            style={isSelfMessage 
              ? selectedMessage?.id === message?.id 
                ? styles.selectedSelfCard 
                : styles.selfCard
              : selectedMessage?.id === message?.id 
                ? styles.selectedOthersCard 
                : styles.othersCard
            }
          >
            <View style={styles.replyTextBox}>
              <Text style={styles.replyTextHeading}>{message?.msg_reply_user_connectly_id == curUser?._id ? "You" : partnerName}</Text>
              <Text style={styles.replyTextContent}>{message.msg_reply_text}</Text>
            </View>
            <Text style={styles.messageText}>{message.msg_text}</Text>
            <Text style={styles.timeStampText}>{handleFormatDateToString(message.timestamp)}</Text>
          </TouchableOpacity>
        }

      {/* IMPLEMENT LOCATION TYPE PART */}
      { message && message?.msg_type=="location" && 
        <TouchableOpacity 
          activeOpacity={1}
          onLongPress={() => {
            if(message?.sender != curUser?._id) return;
            selectedMessage?.id === message?.id 
              ? setSelectedMessage(null) 
              : setSelectedMessage(message);
          }} 
          onPress={() => {
            if (selectedMessage?.id === message?.id) {
              setSelectedMessage(null);
            }
          }}
          style={isSelfMessage 
            ? selectedMessage?.id === message?.id 
              ? styles.selectedSelfCard 
              : styles.selfCard
            : selectedMessage?.id === message?.id 
              ? styles.selectedOthersCard 
              : styles.othersCard
          }
          >
          <TouchableOpacity 
            onPress={()=>openLocationOnMap(message.msg_text)}
            style={styles.locationContainer}>
            <Image source={location} style={styles.image} resizeMode="cover" />
          </TouchableOpacity>
          <Text style={styles.timeStampText}>{handleFormatDateToString(message.timestamp)}</Text>
        </TouchableOpacity>
      }
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  selectedSelfCard: {
    backgroundColor: "#f18eb2",
    borderWidth: 1,
    borderColor: "#cc195b",
    padding: 10,
    paddingBottom: 25,
    marginVertical: 10,
    borderRadius: 10,
    marginLeft: 80,
  },
  selfCard: {
    backgroundColor: "#FFD00033",
    padding: 10,
    marginVertical: 10,
    paddingBottom: 25,
    borderRadius: 10,
    marginLeft: 80,
  },
  selectedOthersCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#888",
    padding: 10,
    paddingBottom: 25,
    marginVertical: 10,
    borderRadius: 10,
    marginRight: 80,
  },
  othersCard: {
    backgroundColor: "#f1f1f1",
    padding: 10,
    marginVertical: 10,
    paddingBottom: 25,
    borderRadius: 10,
    marginRight: 80,
  },
  replyTextBox: {
    width: "100%",
    backgroundColor: "#fff",
    padding: 5,
    borderRadius: 5,
    marginBottom: 10,
  },
  replyButton: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    width: 80,
    height: "100%",
  },
  replyText: {
    color: "#ccc",
    fontWeight: "bold",
  },
  replyTextHeading: {
    color: "#000",
    fontSize: 14,
    fontWeight: "600"
  },
  replyTextContent: {
    color: "#888",
    fontSize: 12,
  },
  messageText: {
    fontSize: 16,
    color: "#333",
  },
  timeStampText: {
    fontSize: 12,
    color: "#888",
    position: "absolute",
    bottom: 5,
    right: 5
  },
  locationContainer: {
    height: 150,
    width: "100%",
    borderRadius: 8,
    overflow: "hidden", // Ensures content stays inside the border
    backgroundColor: "#f0f0f0", // Just for visibility
    justifyContent: "center", // Centering the image
    alignItems: "center",
    marginBottom: 8,
  },
  image: {
    width: "100%", // Ensures the image fits within the container
    height: "100%",
  },
});

export default MessageCard;
