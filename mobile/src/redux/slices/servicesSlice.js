import {createSlice} from '@reduxjs/toolkit';

const servicesSlice = createSlice({
  name: 'services',
  initialState: {
    items: [],
    isLoading: false,
    error: null,
    selectedService: null,
    categories: [],
  },
  reducers: {
    setServices: (state, action) => {
      state.items = action.payload;
    },
    setSelectedService: (state, action) => {
      state.selectedService = action.payload;
    },
    setCategories: (state, action) => {
      state.categories = action.payload;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearError: state => {
      state.error = null;
    },
  },
});

export const {
  setServices,
  setSelectedService,
  setCategories,
  setLoading,
  setError,
  clearError,
} = servicesSlice.actions;
export default servicesSlice.reducer;
