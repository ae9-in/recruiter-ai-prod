import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState } from '../store';
import {
  setCredentials,
  clearCredentials,
  setMfaRequired,
  setAuthLoading,
} from '../store/authSlice';
import authService from '../services/authService';
import { useToast } from './useToast';

export const useAuth = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const authState = useSelector((state: RootState) => state.auth);

  const login = useCallback(
    async (payload: any) => {
      dispatch(setAuthLoading(true));
      try {
        const res = await authService.login(payload);
        
        if (res.data?.mfaRequired) {
          dispatch(setMfaRequired(res.data.userId));
          showToast('MFA verification is required to complete login.', 'warning');
          return { mfaRequired: true };
        }

        const { user, accessToken } = res.data;
        dispatch(setCredentials({ user, accessToken }));
        showToast('Successfully logged in!', 'success');
        
        if (user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/recruiter');
        }
        return { success: true };
      } catch (error: any) {
        showToast(error.response?.data?.message || 'Login failed. Please verify credentials.', 'error');
        dispatch(setAuthLoading(false));
        return { error };
      }
    },
    [dispatch, navigate, showToast]
  );

  const logout = useCallback(async () => {
    dispatch(setAuthLoading(true));
    try {
      await authService.logout();
    } catch (e) {
      // Ignore network errors on logout
    }
    dispatch(clearCredentials());
    showToast('Logged out successfully.', 'info');
    navigate('/login');
  }, [dispatch, navigate, showToast]);

  const verifyMfa = useCallback(
    async (code: string) => {
      try {
        const res = await authService.mfaVerify(code);
        showToast('MFA verified and enabled successfully.', 'success');
        return res.data;
      } catch (error: any) {
        showToast(error.response?.data?.message || 'MFA validation failed.', 'error');
        throw error;
      }
    },
    [showToast]
  );

  const refreshMe = useCallback(async () => {
    dispatch(setAuthLoading(true));
    try {
      const res = await authService.getMe();
      const user = res.data;
      // Fetch access token via interceptor silent refresh
      dispatch(setCredentials({ user, accessToken: storeToken() }));
    } catch (error) {
      dispatch(clearCredentials());
    } finally {
      dispatch(setAuthLoading(false));
    }
  }, [dispatch]);

  // Private helper to get token
  const storeToken = () => {
    return storeTokenVal;
  };

  return {
    ...authState,
    login,
    logout,
    verifyMfa,
    refreshMe,
  };
};

let storeTokenVal = '';
export const setGlobalStoreToken = (token: string) => {
  storeTokenVal = token;
};
export default useAuth;
