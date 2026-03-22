import { createSlice } from '@reduxjs/toolkit';

const walletSlice = createSlice({
  name: 'wallet',
  initialState: {
    cashbackBalance: 0,
    totalCashbackEarned: 0,
    totalCashbackWithdrawn: 0,
    transactions: [],
    loading: false,
    error: null,
    bankAccount: null,
  },
  reducers: {
    fetchWalletStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchWalletSuccess: (state, action) => {
      state.loading = false;
      state.cashbackBalance = action.payload.cashbackBalance;
      state.totalCashbackEarned = action.payload.totalCashbackEarned;
      state.totalCashbackWithdrawn = action.payload.totalCashbackWithdrawn;
      state.transactions = action.payload.transactions || [];
    },
    fetchWalletError: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    updateCashback: (state, action) => {
      state.cashbackBalance = action.payload;
    },
    addTransaction: (state, action) => {
      state.transactions.unshift(action.payload);
    },
    setBankAccount: (state, action) => {
      state.bankAccount = action.payload;
    },
    withdrawCashback: (state, action) => {
      state.cashbackBalance -= action.payload.amount;
      state.transactions.unshift({
        id: `WITHDRAW_${Date.now()}`,
        type: 'withdrawn',
        amount: action.payload.amount,
        status: 'pending',
      });
    },
  },
});

export const {
  fetchWalletStart,
  fetchWalletSuccess,
  fetchWalletError,
  updateCashback,
  addTransaction,
  setBankAccount,
  withdrawCashback,
} = walletSlice.actions;

export default walletSlice.reducer;
