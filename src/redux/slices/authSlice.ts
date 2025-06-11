import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Define the user state type
interface AuthState {
  user: any | null;
  token: string | null;
}

// Initial state
const initialState: AuthState = {
  user: null,
  token: null,
};

// Create slice
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<{ user: any; token: string }>) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
    },
    addUserFollowing: (state, action) => {
      const userId = action.payload;
      if (state.user?.profileID?.following) {
        if (!state.user.profileID.following.includes(userId)) {
          state.user.profileID.following.push(userId);
        }
      } else {
        state.user.profileID.following = [userId];
      }
    },
    removeUserFollowing: (state, action) => {
      const userId = action.payload;
      if (state.user?.profileID?.following) {
        state.user.profileID.following = state.user.profileID.following.filter(
          id => id !== userId
        );
      }
    },
    updateUserProfile: (state, action) => {
      if (state.user) {
        state.user.profileID = { ...state.user.profileID, ...action.payload };
      }
    },
  },
});

// Export actions
export const { setUser, logout, addUserFollowing, 
  removeUserFollowing, 
  updateUserProfile  } = authSlice.actions;

// Export reducer
export default authSlice.reducer;
