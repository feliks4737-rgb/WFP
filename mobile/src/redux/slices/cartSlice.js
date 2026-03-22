import {createSlice} from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    totalPrice: 0,
    totalItems: 0,
    isLoading: false,
    error: null,
  },
  reducers: {
    setCart: (state, action) => {
      state.items = action.payload.items;
      state.totalPrice = action.payload.totalPrice;
      state.totalItems = action.payload.totalItems;
    },
    addItem: (state, action) => {
      const {serviceId, quantity, price, service} = action.payload;
      const existingItem = state.items.find(
        item => item.serviceId === serviceId,
      );

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.items.push({
          id: Date.now().toString(),
          serviceId,
          quantity,
          price,
          service,
        });
      }

      state.totalItems += quantity;
      state.totalPrice += price * quantity;
    },
    updateItem: (state, action) => {
      const {itemId, quantity} = action.payload;
      const item = state.items.find(i => i.id === itemId);

      if (item) {
        const priceDiff = item.price * (quantity - item.quantity);
        state.totalPrice += priceDiff;
        state.totalItems += quantity - item.quantity;
        item.quantity = quantity;
      }
    },
    removeItem: (state, action) => {
      const itemId = action.payload;
      const item = state.items.find(i => i.id === itemId);

      if (item) {
        state.totalPrice -= item.price * item.quantity;
        state.totalItems -= item.quantity;
        state.items = state.items.filter(i => i.id !== itemId);
      }
    },
    clearCart: state => {
      state.items = [];
      state.totalPrice = 0;
      state.totalItems = 0;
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
  setCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
  setLoading,
  setError,
} = cartSlice.actions;
export default cartSlice.reducer;
