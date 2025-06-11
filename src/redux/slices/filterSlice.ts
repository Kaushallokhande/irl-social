import { createSlice, PayloadAction } from "@reduxjs/toolkit";


// Define the user state type
interface FilterState {
    profilesFilter: any | null;
    postsFilter: any | null;
}

// Initial state
const initialState: FilterState = {
    profilesFilter: {
        city: [],
        minAge: 18,
        maxAge: 50,
    },
    postsFilter: null,
};

// Create slice
const filterSlice = createSlice({
  name: "filter",
  initialState,
  reducers: {
    setProfilesFilter: (state, action: PayloadAction<{ profilesFilter: any }>) => {
        return { ...state, profilesFilter: action.payload.profilesFilter };
    },
      
    setPostsFilter: (state, action: PayloadAction<{ postsFilter: any }>) => {
        return { ...state, postsFilter: action.payload.postsFilter };
    },
    
   
    clearFilter: (state) => {
      state.profilesFilter = null;
      state.postsFilter = null;
    },
  },
});

// Export actions
export const { setProfilesFilter, setPostsFilter, clearFilter } = filterSlice.actions;

// Export reducer
export default filterSlice.reducer;
