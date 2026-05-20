import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    isAuthenticated: false,
    token: null,
    user: null,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setAuthenticated: (state, action) => {
            state.isAuthenticated = true;
            if (typeof action.payload === "string") {
                state.token = action.payload;
            } else if (action.payload && typeof action.payload === "object") {
                state.token = action.payload.token;
                state.user = action.payload.user;
            }
        },
        logout: (state) => {
            state.isAuthenticated = false;
            state.token = null;
            state.user = null;
        },
    },
});

export const { setAuthenticated, logout } = authSlice.actions;
export default authSlice.reducer;
