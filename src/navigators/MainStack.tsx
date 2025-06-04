// stacks/MainStack.tsx
import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import AppLayout from '../screens/Main/AppLayout';
import ProfileScreen from '../screens/Main/Profile';
import { Routes } from './RouteNames';
import ChatPage from '../screens/Main/ChatPage';
import PostPage from '../screens/Main/PostPage';
import EditProfile from '../screens/Main/EditProfile';
import PlansPage from '../screens/Main/PlansPage';
import EditPlan from '../screens/Main/EditPlan';
import BookPlan from '../screens/Main/BookPlan';
import PlansForMe from '../screens/Main/PlansForMe';
import PlansByMe from '../screens/Main/PlansByMe';
import OfferedPlans from '../screens/Main/OfferedPlans';
import NotificationPage from '../screens/Main/NotificationPage';
import BookingRequestPage from '../screens/Main/BookingRequestPage';
import ConnectionRequestPage from '../screens/Main/ConnectionRequestPage';
import AddPost from '../screens/Main/AddPost';
import Settings from '../screens/Main/Settings';
import EditPost from '../screens/Main/EditPost';
import ProfileFFCDetails from '../screens/Main/ProfileFFCDetails';
import ChatListPage from '../components/screen_components/ChatListPage';
import WalletPage from '../components/screen_components/WalletPage';
import SearchCategoryPage from '../components/screen_components/SearchCategoryPage';
import BookingsByMe from '../screens/Main/BookingsByMe';

const MainStackNavigator = createStackNavigator();

const MainStack = () => {
    return (
        <MainStackNavigator.Navigator screenOptions={{ headerShown: false }}  initialRouteName={Routes.main.Home}>
            <MainStackNavigator.Screen name={Routes.main.Home} component={AppLayout} />
            <MainStackNavigator.Screen name={Routes.main.Profile} component={ProfileScreen} />
            <MainStackNavigator.Screen name={Routes.main.Post} component={PostPage} />
            <MainStackNavigator.Screen name={Routes.main.EditProfile} component={EditProfile} />
            <MainStackNavigator.Screen name={Routes.main.Plans} component={PlansPage} />
            <MainStackNavigator.Screen name={Routes.main.OfferedPlans} component={OfferedPlans} />

            <MainStackNavigator.Screen name={Routes.main.EditPlan} component={EditPlan} />
            <MainStackNavigator.Screen name={Routes.main.BookPlan} component={BookPlan} />
            <MainStackNavigator.Screen name={Routes.main.PlansForMe} component={PlansForMe} />
            <MainStackNavigator.Screen name={Routes.main.PlansByMe} component={PlansByMe} />
            <MainStackNavigator.Screen name={Routes.main.Notification} component={NotificationPage} />
            <MainStackNavigator.Screen name={Routes.main.BookingRequestPage} component={BookingRequestPage} />
            <MainStackNavigator.Screen name={Routes.main.ConnectionRequestPage} component={ConnectionRequestPage} />
            <MainStackNavigator.Screen name={Routes.main.AddPost} component={AddPost} />
            <MainStackNavigator.Screen name={Routes.main.Chat} component={ChatPage} />
            <MainStackNavigator.Screen name={Routes.main.Settings} component={Settings} />
            <MainStackNavigator.Screen name={Routes.main.EditPost} component={EditPost} />
            <MainStackNavigator.Screen name={Routes.main.WalletPage} component={WalletPage} />
            <MainStackNavigator.Screen name={Routes.main.ProfileFFCDetails} component={ProfileFFCDetails} />
            <MainStackNavigator.Screen name={Routes.main.ChatListPage} component={ChatListPage} />
            <MainStackNavigator.Screen name={Routes.main.SearchCategoryPage} component={SearchCategoryPage} />
            <MainStackNavigator.Screen name={Routes.main.BookingsByMe} component={BookingsByMe} />
        </MainStackNavigator.Navigator>
    );
};

export default MainStack;
