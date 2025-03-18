import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native'
import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { apiCall } from '../../utils/api';
import { setConnReqs } from '../../redux/slices/contentSlice';
import { showToast } from '../../utils/error';
import defaultUserImage from "../../assets/default_user.png";

export default function ConnectionRequestPage({ navigation }: any) {
    const dispatch = useDispatch();
    const connReqs = useSelector((state: RootState) => state.content.connReqs);
    const curUser = useSelector((state: RootState) => state.auth.user);
    const [loading, setLoading] = useState(false);
    

    useEffect(() => {
        fetchConnectionRequests();
    },[]);

    const handleAccept = async (id) => {
        if(loading) return;
        setLoading(true);
        try {
            const response = await apiCall(`/connect/accept`, "patch", { connectionId: id });
            
            if (response.statusCode === 200) {
                showToast("Accepted connection request!");
                fetchConnectionRequests();
            }
            setLoading(false);
        } catch (err) {
            console.error(err);
            showToast("Error accepting connection request");
            setLoading(false);
        }
    }

    const handleReject = async (id) => {
        if(loading) return;
        setLoading(true);
        try {
            
            const response = await apiCall(`/connect/reject`, "patch", { connectionId: id });
            
            if (response.statusCode === 200) {
                showToast("Rejected connection request!")
                fetchConnectionRequests();
            }
            
        setLoading(false);
        } catch (err) {
            console.error(err);
            showToast("Error accepting connection request");
            
        setLoading(false);
        }
    }

    const fetchConnectionRequests = async () => {
        try {
          const response = await apiCall(`/connect/requested/${curUser?._id}`,"get");
          if(response.statusCode === 200) {
            dispatch(setConnReqs({ connReqs: response.data }));
          }
        } catch (error) {
          showToast("Error while fetching connection requests");
        }
      };


    
    return (
        <ScrollView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headingText}>Connection Requests</Text>
            </View>

            {/* Requests List */}
            { connReqs && connReqs.length > 0 &&
                connReqs.map((req: any, index: number) => (
                    <View key={index} style={styles.blockContainer}>
                        <View style={styles.innerBlockContainer}>
                            { req?.booking_requester?.profileID?.profilePic
                                ? <Image source={{ uri: req?.requester?.profileID?.profilePic }} style={styles.profileImage} />
                                : <Image source={defaultUserImage} style={styles.profileImage} />
                            }
                            <View>
                                <Text style={styles.bigText}>{req?.requester?.username}</Text>
                                <Text style={styles.smallText}>{req?.requester?.email}</Text>    
                            </View>
                        </View>
                        <View style={styles.buttonContainer}>
                            <TouchableOpacity 
                                onPress={() => {handleReject(req?._id)}} 
                                    style={styles.simpleButton}>
                                <Text style={styles.simpleButtonText}>Decline</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                onPress={() => {handleAccept(req?._id)}} 
                                    style={styles.specialButton}>
                                <Text style={styles.specialButtonText}>Accept</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                ))
            }
        </ScrollView>
    )
}

const styles= StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        gap: 20,
        paddingHorizontal: 20
    },
    header: {
        backgroundColor: '#fff',
        paddingTop: 20,
        paddingBottom: 20,

    },
    blockContainer: {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        width: "100%",
        padding: 15,
        backgroundColor: "#f1f1f1", 
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 15,
        marginVertical: 5
    },
    innerBlockContainer: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingBottom: 15,
        gap: 15,
        borderRadius: 15,
    },
    innerTextBlockContainer: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingBottom: 8,
        gap: 5,
        borderRadius: 15,
    },
    headingText: {
        fontSize: 18,
        color: "#000",
        fontWeight: "700"
    },
    bigText: {
        fontSize: 16,
        color: "#000",
        fontWeight: "700"
    },
    mediumText: {
        fontSize: 14,
        color: "#000",
        fontWeight: "700"
    },
    simpleText: {
        fontSize: 12,
        color: "#000",
        fontWeight: "700"

    },
    smallText: {
        fontSize: 12,
        color: "#000"
    },
    specialText: {
        fontSize: 12,
        color: "#000",
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 7,
        paddingHorizontal: 8,
        paddingVertical: 2
    },
    buttonContainer: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingTop: 8,
        gap: 5,
        borderRadius: 15,
    },
    specialButton: {
        flex: 1,
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "#D81B60", 
        borderRadius: 15,
        paddingVertical: 5,
        paddingHorizontal: 15,
  },
  specialButtonText: {
      fontSize: 15,
      color: "#FFF",
      fontWeight: "600",
      borderRadius: 7,
      paddingHorizontal: 8,
      paddingVertical: 2
  },
    simpleButton: {
        flex: 1,
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: "#FFF", 
        borderWidth: 1,
        borderColor: "#CCC",
        borderRadius: 15,
        paddingVertical: 5,
        paddingHorizontal: 15,
  },
  simpleButtonText: {
      fontSize: 15,
      color: "#888",
      fontWeight: "600",
      borderRadius: 7,
      paddingHorizontal: 8,
      paddingVertical: 2
  },
    spacingBlock: {
        marginTop: 20,
        marginBottom: 10
    },
    profileImage: {
      height: 40,
      width: 40,
      borderRadius: 20,
      backgroundColor: "#ccc"
    }
});