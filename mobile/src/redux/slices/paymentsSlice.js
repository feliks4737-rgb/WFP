import { createSlice } from '@reduxjs/toolkit';

const paymentsSlice = createSlice({
  name: 'payments',
  initialState: {
    methods: ['card', 'cash', 'sber_pay', 't_pay', 'yandex_pay', 'yandex_split'],
    selectedMethod: 'card',
    payments: [],
    loading: false,
    error: null,
  },
  reducers: {
    setPaymentMethod: (state, action) => {
      state.selectedMethod = action.payload;
    },
    setPayments: (state, action) => {
      state.payments = action.payload;
    },
    addPayment: (state, action) => {
      state.payments.unshift(action.payload);
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setPaymentMethod,
  setPayments,
  addPayment,
  setLoading,
  setError,
  clearError,
} = paymentsSlice.actions;

export default paymentsSlice.reducer;
