import { createSlice } from '@reduxjs/toolkit';

const counterSlice = createSlice({
    name: 'counter',
    initialState: {
        quantities: {},
    },
    reducers: {
        incrementQuantity(state, action) {
            const productId = action.payload;
            const current = state.quantities[productId] ?? 1;
            state.quantities[productId] = Math.min(99, current + 1);
        },
        decrementQuantity(state, action) {
            const productId = action.payload;
            const current = state.quantities[productId] ?? 1;
            state.quantities[productId] = Math.max(1, current - 1);
        },
        setQuantity(state, action) {
            const { productId, value } = action.payload;
            const parsed = Number(value);
            state.quantities[productId] = Number.isFinite(parsed)
                ? Math.min(99, Math.max(1, Math.trunc(parsed)))
                : 1;
        },
        resetQuantity(state, action) {
            delete state.quantities[action.payload];
        },
    },
});

export const {
    incrementQuantity,
    decrementQuantity,
    setQuantity,
    resetQuantity,
} = counterSlice.actions;

export default counterSlice.reducer;
