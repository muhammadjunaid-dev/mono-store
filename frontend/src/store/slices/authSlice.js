import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosClient from '../../api/axiosClient';

function loadStoredAuth() {
    try {
        const token = localStorage.getItem('mono_token');
        const rawUser = localStorage.getItem('mono_user');
        const user = rawUser ? JSON.parse(rawUser) : null;
        if (!token || !user) {
            return { token: null, user: null };
        }
        return { token, user };
    } catch {
        localStorage.removeItem('mono_token');
        localStorage.removeItem('mono_user');
        return { token: null, user: null };
    }
}

function extractApiError(err, fallback) {
    const data = err.response?.data;
    if (Array.isArray(data?.errors) && data.errors.length > 0) {
        return data.errors.map((e) => e.message).join(' ');
    }
    return data?.message || fallback;
}

export const loginUser = createAsyncThunk(
    'auth/loginUser',
    async (credentials, { rejectWithValue }) => {
        try {
            const response = await axiosClient.post('/auth/login', credentials);
            const { user, token } = response.data.data;
            // TODO(security): Migrate JWT storage from localStorage to HttpOnly Secure cookies when backend cookie auth is introduced.
            localStorage.setItem('mono_token', token);
            localStorage.setItem('mono_user', JSON.stringify(user));
            return { user, token };
        } catch (err) {
            return rejectWithValue(extractApiError(err, 'Unable to sign in'));
        }
    }
);

export const registerUser = createAsyncThunk(
    'auth/registerUser',
    async (payload, { rejectWithValue }) => {
        try {
            const response = await axiosClient.post('/auth/register', payload);
            const { user, token } = response.data.data;
            localStorage.setItem('mono_token', token);
            localStorage.setItem('mono_user', JSON.stringify(user));
            return { user, token };
        } catch (err) {
            return rejectWithValue(extractApiError(err, 'Unable to create account'));
        }
    }
);

export const fetchCurrentUser = createAsyncThunk(
    'auth/fetchCurrentUser',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axiosClient.get('/auth/me');
            const { user } = response.data.data;
            localStorage.setItem('mono_user', JSON.stringify(user));
            return user;
        } catch (err) {
            return rejectWithValue(extractApiError(err, 'Session expired'));
        }
    }
);

const stored = loadStoredAuth();

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: stored.user,
        token: stored.token,
        status: 'idle',
        error: null,
    },
    reducers: {
        logout(state) {
            state.user = null;
            state.token = null;
            state.status = 'idle';
            state.error = null;
            localStorage.removeItem('mono_token');
            localStorage.removeItem('mono_user');
        },
        clearAuthError(state) {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.error = null;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || 'Unable to sign in';
            })
            .addCase(registerUser.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.error = null;
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || 'Unable to create account';
            })
            .addCase(fetchCurrentUser.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchCurrentUser.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.user = action.payload;
                state.error = null;
            })
            .addCase(fetchCurrentUser.rejected, (state, action) => {
                state.status = 'failed';
                state.user = null;
                state.token = null;
                state.error = action.payload || null;
            });
    },
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
