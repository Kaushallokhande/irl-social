import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// Define the user state type
interface ChatState {
  chatList: any | null;
  chatData: any | null;
}

// Initial state
const initialState: ChatState = {
  chatList: null,
  chatData: null,
};

// Create slice
const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setChatList: (state, action: PayloadAction<{ chatList: any }>) => {
        return { ...state, chatList: action.payload.chatList };
    },
      
    setChatData: (state, action: PayloadAction<{ chatData: any }>) => {
        return { ...state, chatData: action.payload.chatData };
    },

    clearChats: (state) => {
      state.chatList = null;
      state.chatData = null;
    },
  },
});

// Export actions
export const { setChatList, setChatData, clearChats } = chatSlice.actions;

// Export reducer
export default chatSlice.reducer;
