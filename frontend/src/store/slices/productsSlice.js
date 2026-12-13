import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axiosClient from '../../api/axiosClient';

export const fetchProducts = createAsyncThunk(
    'products/fetchProducts',
    async (params = {}, { rejectWithValue }) => {
        try {
            const { search, category, sortBy, sortOrder, page, limit } = params;
            const queryParams = {};

            if (search) queryParams.search = search;
            if (category) queryParams.category = category;
            if (sortBy) queryParams.sortBy = sortBy;
            if (sortOrder) queryParams.sortOrder = sortOrder;
            if (page) queryParams.page = page;
            if (limit) queryParams.limit = limit;

            const response = await axiosClient.get('/products', { params: queryParams });
            return response.data.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed to load products');
        }
    }
);

export const fetchCategories = createAsyncThunk(
    'products/fetchCategories',
    async (_, { rejectWithValue }) => {
        try {
            const response = await axiosClient.get('/categories');
            return response.data.data.categories;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || 'Failed to load categories');
        }
    }
);

const productsSlice = createSlice({
    name: 'products',
    initialState: {
        items: [],
        categories: [],
        pagination: {
            page: 1,
            limit: 8,
            totalItems: 0,
            totalPages: 0,
        },
        status: 'idle',
        categoriesStatus: 'idle',
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.items = action.payload.products;
                state.pagination = action.payload.pagination;
                state.error = null;
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload || 'Failed to load products';
            })
            .addCase(fetchCategories.pending, (state) => {
                state.categoriesStatus = 'loading';
            })
            .addCase(fetchCategories.fulfilled, (state, action) => {
                state.categoriesStatus = 'succeeded';
                state.categories = action.payload;
            })
            .addCase(fetchCategories.rejected, (state) => {
                state.categoriesStatus = 'failed';
            });
    },
});

export default productsSlice.reducer;
