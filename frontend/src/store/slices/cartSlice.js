import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosClient from '../../api/axiosClient';
import { logout } from './authSlice';

export const fetchCart = createAsyncThunk(
    'cart/fetchCart',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axiosClient.get('/cart');
            return response.data.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed to load cart');
        }
    }
);

export const addToCart = createAsyncThunk(
    'cart/addToCart',
    async ({ productId, quantity = 1 }, { rejectWithValue }) => {
        try {
            const response = await axiosClient.post('/cart/items', { productId, quantity });
            return response.data.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed to add item to cart');
        }
    }
);

export const updateCartQuantity = createAsyncThunk(
    'cart/updateCartQuantity',
    async ({ productId, quantity }, { rejectWithValue }) => {
        try {
            const response = await axiosClient.patch(`/cart/items/${productId}`, { quantity });
            return response.data.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed to update cart quantity');
        }
    }
);

export const removeFromCart = createAsyncThunk(
    'cart/removeFromCart',
    async (productId, { rejectWithValue }) => {
        try {
            const response = await axiosClient.delete(`/cart/items/${productId}`);
            return response.data.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed to remove item from cart');
        }
    }
);

const initialState = {
    items: [],
    itemCount: 0,
    totalAmount: 0,
    status: 'idle',
    error: null,
};

function applyCartPayload(state, payload) {
    state.items = payload.items;
    state.itemCount = payload.itemCount;
    state.totalAmount = payload.totalAmount;
    state.status = 'succeeded';
    state.error = null;
}

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        clearCartLocal() {
            return initialState;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCart.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchCart.fulfilled, (state, action) => {
                applyCartPayload(state, action.payload);
            })
            .addCase(fetchCart.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || 'Failed to load cart';
            })
            .addCase(addToCart.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(addToCart.fulfilled, (state, action) => {
                applyCartPayload(state, action.payload);
            })
            .addCase(addToCart.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || 'Failed to add item to cart';
            })
            .addCase(updateCartQuantity.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(updateCartQuantity.fulfilled, (state, action) => {
                applyCartPayload(state, action.payload);
            })
            .addCase(updateCartQuantity.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || 'Failed to update cart quantity';
            })
            .addCase(removeFromCart.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(removeFromCart.fulfilled, (state, action) => {
                applyCartPayload(state, action.payload);
            })
            .addCase(removeFromCart.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || 'Failed to remove item from cart';
            })
            .addCase(logout, () => initialState);
    },
});

export const { clearCartLocal } = cartSlice.actions;
export default cartSlice.reducer;
