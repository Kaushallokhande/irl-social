import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { apiCall } from '../../utils/api';
import { useNavigation } from '@react-navigation/native';
import { Routes } from '../../navigators/RouteNames';
import defaultUserImage from "../../assets/default_user.png";

export default function ConversationCard(conversationProp: any) {
    const navigation = useNavigation();
    const [conversation, setConversation] = useState(null);
    const [user, setUser] = useState(null);
    const curUser = useSelector((state: RootState) => state?.auth?.user);
    const searchText = conversationProp?.searchText || "";
    const chatList = useSelector((state: RootState) => state.chat.chatList);

    useEffect(() => {
        setConversation(conversationProp?.conversation);
    }, [conversationProp]);

    useEffect(() => {
        chatList?.forEach((chat) => {
            if(chat?._id === conversationProp?.conversation?._id)
                setConversation(chat);
        })
    }, [chatList]);
    
    useEffect(() => {
        const getUser = async () => {
            try {
                const userID = conversation?.participants?.find((participant) => participant !== curUser?.profileID?._id);
                
                const response = await apiCall(`/auth/get_user_by_profile`, "post", { 
                    profileId: userID 
                });
                if (response.statusCode === 200) {
                    setUser(response.data);
                }
            } catch (err) {
                console.error(err);
            }
        }
        if(!user && conversation)
            getUser();
    }, [conversation, curUser]);
    if(!user || !user?.username?.toLowerCase().includes(searchText?.toLowerCase()) || !conversation)
        return null;
    return (
        <TouchableOpacity 
            onPress={()=>navigation.navigate(
                Routes.main.Chat, 
                { 
                    conversationID: conversation?._id,
                    userData: user
                }
            )}
            style={styles.container}>
                { user?.profilePic
                    ? <Image 
                        source={{ uri: user?.profilePic }} 
                        style={{ width: 50, height: 50, borderRadius: 25 }} 
                    />
                    : <Image source={defaultUserImage} style={{ width: 50, height: 50, borderRadius: 25 }} />
                }
                <View>
                    <Text style={styles.name}>{user?.username}</Text>
                    <Text style={styles.message}>
                        {conversation?.lastMessage?.msg_text?.length>25 
                            ? conversation?.lastMessage?.msg_text?.slice(0,25)+"..." 
                            : conversation?.lastMessage?.msg_text}

                    </Text>
                </View>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderColor: "#ccc",
        flexDirection: "row",
        gap: 15
    },
    name: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#000"
    },
    message: {
        fontSize: 15,
        color: "#888"
    },
});