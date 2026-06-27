import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserPayload {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'recruiter';
  department?: any;
  mfaEnabled: boolean;
}

interface AuthState {
  user: UserPayload | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  mfaRequiredUserId: string | null;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: true,
  mfaRequiredUserId: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: UserPayload; accessToken: string }>
    ) => {
      state.user = action.payload.user;
      state.token = action.payload.accessToken;
      state.isAuthenticated = true;
      state.mfaRequiredUserId = null;
      state.isLoading = false;
    },
    setMfaRequired: (state, action: PayloadAction<string>) => {
      state.mfaRequiredUserId = action.payload;
      state.isLoading = false;
    },
    clearCredentials: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.mfaRequiredUserId = null;
      state.isLoading = false;
    },
    setAuthLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
});

export const { setCredentials, setMfaRequired, clearCredentials, setAuthLoading } = authSlice.actions;
export default authSlice.reducer;
