import {createSlice} from '@reduxjs/toolkit';

const ordersSlice = createSlice({
  name: 'orders',
  initialState: {
    items: [],
    isLoading: false,
    error: null,
    selectedOrder: null,
  },
  reducers: {
    setOrders: (state, action) => {
      state.items = action.payload;
    },
    setSelectedOrder: (state, action) => {
      state.selectedOrder = action.payload;
    },
    addOrder: (state, action) => {
      state.items.push(action.payload);
    },
    updateOrder: (state, action) => {
      const index = state.items.findIndex(o => o.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const {
  setOrders,
  setSelectedOrder,
  addOrder,
  updateOrder,
  setLoading,
  setError,
} = ordersSlice.actions;
export default ordersSlice.reducer;
