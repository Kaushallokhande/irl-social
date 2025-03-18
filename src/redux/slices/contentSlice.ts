import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Define the user state type
interface ContentState {
  profiles: any | null;
  posts: any | null;
  connReqs: any | null;
  bookReqs: any | null;
  notifications: any | null;
}

// Initial state
const initialState: ContentState = {
  profiles: null,
  posts: null,
  connReqs: null,
  bookReqs: null,
  notifications: null,
};

// Create slice
const contentSlice = createSlice({
  name: "content",
  initialState,
  reducers: {
    setProfiles: (state, action: PayloadAction<{ profiles: any }>) => {
        return { ...state, profiles: action.payload.profiles };
    },
      
    setPosts: (state, action: PayloadAction<{ posts: any }>) => {
        return { ...state, posts: action.payload.posts };
    },
      
    setConnReqs: (state, action: PayloadAction<{ connReqs: any }>) => {
        return { ...state, connReqs: action.payload.connReqs };
    },

    setBookReqs: (state, action: PayloadAction<{ bookReqs: any }>) => {
        return { ...state, bookReqs: action.payload.bookReqs };
    },

    setNotifications: (state, action: PayloadAction<{ notifications: any }>) => {
        return { ...state, notifications: action.payload.notifications };
    },

    clearContent: (state) => {
      state.profiles = null;
      state.posts = null;
      state.connReqs = null;
      state.bookReqs = null;
      state.notifications = null;
    },
  },
});

// Export actions
export const { setProfiles, setPosts, setConnReqs, setBookReqs, setNotifications, clearContent } = contentSlice.actions;

// Export reducer
export default contentSlice.reducer;
