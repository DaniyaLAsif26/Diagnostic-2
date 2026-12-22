import { configureStore } from "@reduxjs/toolkit";
import { toast } from 'sonner'
import cartReducer from '../features/cart/cartSlice.js'
import authReducer, { clearUser } from '../features/auth/authSlice.js'
import { setSessionExpiredHandler } from '../api/api.js'
import { loadCart, saveCart } from "./persist";

export const store = configureStore({
    reducer: {
        cart: cartReducer,
        auth: authReducer,
    },
    preloadedState: {
        cart: loadCart()
    }
})

let last = store.getState().cart

store.subscribe(() => {
    const cart = store.getState().cart
    if (cart !== last) {
        last = cart;
        saveCart(cart)
    }
})

// If the session ends while the app is open, log out in the UI too
setSessionExpiredHandler(() => {
    if (store.getState().auth.status === 'authenticated') {
        toast.error('Your session has expired. Please log in again')
    }
    store.dispatch(clearUser())
})