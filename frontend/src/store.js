import { configureStore } from '@reduxjs/toolkit';
import authReducer from './features/authSlice';
import sketchbookReducer from "./features/sketchbooks/sketchbookSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    sketchbooks: sketchbookReducer,
  },
});