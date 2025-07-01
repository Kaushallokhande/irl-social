import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { useNavigation, useRoute } from "@react-navigation/native";
import { View, Text, FlatList, StyleSheet, Image, TouchableOpacity } from "react-native";
import { Routes } from "../../navigators/RouteNames";
import defaultUserImage from "../../assets/default_user.png";

const Tab = createMaterialTopTabNavigator();

const UserItem = ({ item, NavigateToProfile }) => (
  <TouchableOpacity 
    onPress={()=>NavigateToProfile(item?._id)}
    style={styles.card}>
    { item?.profileID?.profilePic  
      ? <Image source={{ uri: item?.profileID?.profilePic }} style={styles.profilePic} />
      : <Image source={defaultUserImage} style={styles.profilePic} />
    }
    <View style={{flexDirection: "column", alignItems: "flex-start"}}>
        <Text style={styles.username}>{item?.username}</Text>
        <Text style={styles.email}>{item?.profileID?.handle}</Text>
    </View>
  </TouchableOpacity>
);

const FollowersScreen = ({ route, NavigateToProfile }) => {
  const followers = route.params?.followers || [];
  return (
    <FlatList
      data={followers.map((f) => f.follower_id)}
      keyExtractor={(item) => item?._id}
      renderItem={({ item }) => <UserItem item={item} NavigateToProfile={NavigateToProfile} />}
      contentContainerStyle={styles.listContainer}
    />
  );
};

const FollowingsScreen = ({ route, NavigateToProfile }) => {
  const followings = route.params?.followings || [];
  return (
    <FlatList
      data={followings.map((f) => f.following_id)}
      keyExtractor={(item) => item?._id}
      renderItem={({ item }) => <UserItem item={item} NavigateToProfile={NavigateToProfile}  />}
      contentContainerStyle={styles.listContainer}
    />
  );
};

const ConnectionsScreen = ({ route, NavigateToProfile }) => {
  const connections = route.params?.connections || [];
  return (
    <FlatList
      data={connections.map((c) => c.receiver || c.requester)} 
      keyExtractor={(item) => item?._id}
      renderItem={({ item }) => <UserItem item={item} NavigateToProfile={NavigateToProfile} />}
      contentContainerStyle={styles.listContainer}
    />
  );
};

export default function ProfileFFCDetails() {
    const navigation = useNavigation();
    const route = useRoute();
    const { connections = [], followers = [], followings = [], currTab = "Followers" } = route.params || {};
    console.log("connections", connections);
    console.log("followers", followers);
    console.log("followings", followings);
    

    const NavigateToProfile = (userID) => {
        navigation.navigate(Routes.main.Profile, {userID});
    }

  return (
    <Tab.Navigator
      initialRouteName={currTab}
      screenOptions={{
        tabBarStyle: { backgroundColor: "#d81b60" },
        tabBarLabelStyle: { fontSize: 14, fontWeight: "bold", color: "white" },
        tabBarIndicatorStyle: { backgroundColor: "white", height: 3 },
      }}
    >
      <Tab.Screen name="Followers">
        {() => <FollowersScreen route={{ params: { followers } }} NavigateToProfile={NavigateToProfile}/>}
      </Tab.Screen>
      <Tab.Screen name="Followings">
        {() => <FollowingsScreen route={{ params: { followings } }} NavigateToProfile={NavigateToProfile} />}
      </Tab.Screen>
      <Tab.Screen name="Connections">
        {() => <ConnectionsScreen route={{ params: { connections } }} NavigateToProfile={NavigateToProfile} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

// 🟢 Styles
const styles = StyleSheet.create({
  listContainer: {
    padding: 10,
  },
  card: {
    backgroundColor: "#fff",
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    flexDirection: "row",
    gap: 15,
    alignItems: "center"
  },
  username: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  email: {
    fontSize: 14,
    color: "#555",
  },
  profilePic: {
    height: 50,
    width: 50,
    borderRadius: 30,
  }
});
