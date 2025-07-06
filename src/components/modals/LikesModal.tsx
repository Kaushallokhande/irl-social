// // LikesModal.tsx
// import React from 'react';
// import {
//   View,
//   Text,
//   FlatList,
//   Pressable,
//   StyleSheet,
//   Dimensions,
// } from 'react-native';
// import Modal from 'react-native-modal';


// interface LikesModalProps {
//   isVisible: boolean;
//   onClose: () => void;
//   likedProfiles: [];
// }

// const LikesModal: React.FC<LikesModalProps> = ({ isVisible, onClose, likedProfiles }) => {
//   const renderProfileItem = ({ item }: any) => (
//     <View style={styles.profileItem}>
//         <Image source={{ uri: item?.userID?.profileID?.profilePic }} style={styles.profilePic} />
//         <Text style={styles.name}>{item.userID?.username}</Text>
//     </View>
//   );

//   return (
//     <Modal
//         isVisible={isVisible}
//         onBackdropPress={onClose}
//         onBackButtonPress={onClose}
//         backdropColor="transparent"
//         backdropOpacity={0}        
//         style={styles.modal}
//     >
//       <View style={styles.modalContent}>
//         <Text style={styles.modalTitle}>Liked By</Text>

//         <FlatList
//           data={likedProfiles}
//           keyExtractor={(item) => item?._id}
//           renderItem={renderProfileItem}
//           contentContainerStyle={{ paddingBottom: 10 }}
//           initialNumToRender={10}
//           maxToRenderPerBatch={10}
//           windowSize={5}
//         />

//         <Pressable onPress={onClose} style={styles.closeButton}>
//           <Text style={styles.closeText}>Close</Text>
//         </Pressable>
//       </View>
//     </Modal>
//   );
// };

// export default LikesModal;

// const { height } = Dimensions.get('window');

// const styles = StyleSheet.create({
//   modal: {
//     justifyContent: 'center',
//     alignItems: 'center',
//     margin: 0, // Fullscreen modal with proper centering
//   },
//   modalContent: {
//     width: '85%',
//     maxHeight: height * 0.6,
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     padding: 20,
//     elevation: 5,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     marginBottom: 16,
//     textAlign: 'center',
//     color: '#000',
//   },
//   profileItem: {
//     paddingVertical: 10,
//     borderBottomWidth: 0.5,
//     borderBottomColor: '#ddd',
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   name: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#666',
//   },
//   username: {
//     fontSize: 14,
//     color: '#666',
//   },
//   profilePic: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//   },
//   closeButton: {
//     marginTop: 16,
//     backgroundColor: '#f0f0f0',
//     paddingVertical: 10,
//     borderRadius: 8,
//     alignItems: 'center',
//   },
//   closeText: {
//     fontWeight: 'bold',
//     color: '#333',
//   },
// });

import React from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Dimensions,
  Image,
} from 'react-native';
import Modal from 'react-native-modal';

// Define the shape of a liked profile item
interface LikedProfile {
  _id: string;
  userID: {
    username: string;
    profileID?: {
      profilePic?: string;
    };
  };
}

// Define props expected by the modal component
interface LikesModalProps {
  isVisible: boolean;
  onClose: () => void;
  likedProfiles: LikedProfile[];
}

const LikesModal: React.FC<LikesModalProps> = ({ isVisible, onClose, likedProfiles }) => {
  const renderProfileItem = ({ item }: { item: LikedProfile }) => {
    const profilePic = item?.userID?.profileID?.profilePic || 'https://via.placeholder.com/40';

    return (
      <View style={styles.profileItem}>
        <Image source={{ uri: profilePic }} style={styles.profilePic} />
        <Text style={styles.name}>{item.userID?.username}</Text>
      </View>
    );
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
    //   animationIn="fadeInUp"
    //   animationOut="fadeOutDown"
      backdropColor="transparent"
      backdropOpacity={0}
      style={styles.modal}
    >
      <View style={styles.modalContent}>
        <Text style={styles.modalTitle}>Liked By</Text>

        <FlatList
          data={likedProfiles}
          keyExtractor={(item) => item._id}
          renderItem={renderProfileItem}
          contentContainerStyle={{ paddingBottom: 10 }}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
        />

        <Pressable onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>Close</Text>
        </Pressable>
      </View>
    </Modal>
  );
};

export default LikesModal;

const { height } = Dimensions.get('window');

const styles = StyleSheet.create({
  modal: {
    justifyContent: 'center',
    alignItems: 'center',
    margin: 0, // Fullscreen modal with proper centering
  },
  modalContent: {
    width: '85%',
    maxHeight: height * 0.6,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    color: '#000',
  },
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#ddd',
  },
  profilePic: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  closeButton: {
    marginTop: 16,
    backgroundColor: '#f0f0f0',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  closeText: {
    fontWeight: 'bold',
    color: '#333',
  },
});
