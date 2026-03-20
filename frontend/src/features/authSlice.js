import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../api/axios";

// Helper function to extract error messages
const getErrorPayload = (error) => {
  // If Laravel sends specific field errors (e.g., "Email taken")
  if (error.response && error.response.data.errors) {
    return error.response.data.errors;
  }
  // If Laravel sends a generic message (e.g., "Server Error")
  if (error.response && error.response.data.message) {
    return { general: error.response.data.message };
  }
  // Network Error
  return { general: error.message };
};

// -----------------------------------------------------
// 1. REGISTER USER
// -----------------------------------------------------
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/register", {
        username: userData.username,
        email: userData.email,
        password: userData.password,
      });

      const { user, token } = response.data;

      // Save the VIP Pass (Token) to LocalStorage so users stay logged in
      localStorage.setItem("token", token);

      return user;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error));
    }
  },
);

// -----------------------------------------------------
// 2. LOGIN USER (Talks to Laravel /login)
// -----------------------------------------------------
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (creds, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/login", {
        email: creds.email,
        password: creds.password,
      });

      const { user, token } = response.data;

      // Save token
      localStorage.setItem("token", token);

      return user;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error));
    }
  },
);

// -----------------------------------------------------
// 3. SOCIAL LOGIN (Talks to Laravel /social-login)
// -----------------------------------------------------
export const socialLogin = createAsyncThunk(
  "auth/socialLogin",
  async (providerData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/social-login", {
        username: providerData.username,
        email: providerData.email,
      });

      const { user, token } = response.data;
      localStorage.setItem("token", token);

      return { user, token };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

// -----------------------------------------------------
// 4. VERIFY EMAIL (Talks to Laravel /verify-email)
// -----------------------------------------------------
export const verifyEmail = createAsyncThunk(
  "auth/verifyEmail",
  async ({ email, code }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/verify-email", {
        email,
        code,
      });
      return response.data; // Returns { message: "Success" }
    } catch (error) {
      if (error.response && error.response.data.message) {
        return rejectWithValue(error.response.data.message);
      }
      return rejectWithValue(error.message);
    }
  },
);

// -----------------------------------------------------
// FORGOT PASSWORD (Sends email)
// -----------------------------------------------------
export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (email, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/forgot-password", {
        email,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error));
    }
  },
);

// -----------------------------------------------------
// RESEND VERIFICATION CODE
// -----------------------------------------------------
export const resendVerificationCode = createAsyncThunk(
  "auth/resendVerificationCode",
  async (email, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/resend-verification", {
        email,
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error));
    }
  },
);

// -----------------------------------------------------
// SAVE NEW PASSWORD (Talks to Laravel /reset-password)
// -----------------------------------------------------
export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async (data, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/reset-password", data);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error));
    }
  },
);

// -----------------------------------------------------
// 5. REDUX STATE
// -----------------------------------------------------
const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    token: localStorage.getItem("token") || null,
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      localStorage.removeItem("token");
    },
    clearError: (state) => {
      state.error = null;
    },
    updateUser: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Social
      .addCase(socialLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
        localStorage.setItem("token", action.payload.token);
      });
  },
});

export const { logout, clearError, updateUser } = authSlice.actions;
export default authSlice.reducer;
