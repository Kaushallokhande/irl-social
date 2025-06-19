import { createSlice, PayloadAction ,createAsyncThunk} from "@reduxjs/toolkit";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiCall } from "../../utils/api";


export const loadProfileFromStorage = createAsyncThunk(
  'profile/loadFromStorage',
  async (_, { rejectWithValue }) => {
    try {
      const profileData = await AsyncStorage.getItem('profileData');
      if (profileData) {
        return JSON.parse(profileData);
      }
      return null;
    } catch (error) {
      return rejectWithValue('Failed to load profile from storage');
    }
  }
);

export const followUser = createAsyncThunk(
    'profile/followUser',
    async({targetUserId,curUserId},{getState,rejectWithValue})=>{
     
     try{
       const response = await apiCall('/follow/', 'post', {
         follower_id: curUserId,
         following_id: targetUserId
       });
       const currentState = getState();
       const updatedFollowing = [...currentState.profile.data.following];
       if (!updatedFollowing.includes(targetUserId)) {
         updatedFollowing.push(targetUserId);
       }
       
       const updatedProfileData = {
         ...currentState.profile.data,
         following: updatedFollowing
       };
       
       await AsyncStorage.setItem('profileData', JSON.stringify(updatedProfileData));
       return response.data;
     }
     catch(error){
       return rejectWithValue(error.response?.data||'Follow Failed');
     }
    } 
   )


   const profileSlice = createSlice({
    name: 'profile',
    initialState: {
      data: {}, 
      loading: false,
      error: null,
    },
    reducers: {
      setProfile(state, action) {
        state.data = action.payload;
      },
      
    },
    extraReducers: (builder) => {
      builder
        .addCase(followUser.pending, (state) => {
          state.loading = true;
        })
        .addCase(followUser.fulfilled, (state, action) => {
          const { follower_id, following_id } = action.payload;
  

          if (!state.data.following.includes(following_id)) {
            state.data.following.push(following_id);
          }
  
          // if (!state.data.followers.includes(follower_id)) {
          //   state.data.followers.push(follower_id);
          // }
          state.loading = false;
          state.error = null;
        })
        .addCase(followUser.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload || 'Follow failed';
        });
    },
  });
  
  export const { setProfile } = profileSlice.actions;
  export default profileSlice.reducer;