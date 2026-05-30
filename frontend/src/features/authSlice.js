import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../api/axios";

// ── Persisted session (token + user snapshot for instant header hydration) ───
const USER_STORAGE_KEY = "user";

const readStoredUser = () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) return null;
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const persistUser = (user) => {
  if (user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
};

// ── Helper ────────────────────────────────────────────────────────────────────
const getErrorPayload = (error) => {
  if (error.response?.data?.errors)  return error.response.data.errors;
  if (error.response?.data?.message) return { general: error.response.data.message };
  return { general: error.message };
};

// ── 1. REGISTER ───────────────────────────────────────────────────────────────
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/register", {
        username: userData.username,
        email:    userData.email,
        password: userData.password,
      });
      const { user, token } = response.data;
      localStorage.setItem("token", token);
      return user;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error));
    }
  },
);

// ── 2. LOGIN ──────────────────────────────────────────────────────────────────
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (creds, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/login", {
        email:    creds.email,
        password: creds.password,
      });
      const { user, token } = response.data;
      localStorage.setItem("token", token);
      return user;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error));
    }
  },
);

// ── 3. SOCIAL LOGIN ───────────────────────────────────────────────────────────
export const socialLogin = createAsyncThunk(
  "auth/socialLogin",
  async (providerData, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/social-login", {
        username: providerData.username,
        email:    providerData.email,
      });
      const { user, token } = response.data;
      localStorage.setItem("token", token);
      return { user, token };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

// ── 4. VERIFY EMAIL ───────────────────────────────────────────────────────────
export const verifyEmail = createAsyncThunk(
  "auth/verifyEmail",
  async ({ email, code }, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/verify-email", { email, code });
      return response.data;
    } catch (error) {
      if (error.response?.data?.message) return rejectWithValue(error.response.data.message);
      return rejectWithValue(error.message);
    }
  },
);

// ── 5. FORGOT PASSWORD ────────────────────────────────────────────────────────
export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (email, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/forgot-password", { email });
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error));
    }
  },
);

// ── 6. RESEND VERIFICATION ────────────────────────────────────────────────────
export const resendVerificationCode = createAsyncThunk(
  "auth/resendVerificationCode",
  async (email, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.post("/resend-verification", { email });
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error));
    }
  },
);

// ── 7. RESET PASSWORD ─────────────────────────────────────────────────────────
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

// ── 8. FETCH USER ON APP LOAD ─────────────────────────────────────────────────
// Called on every app mount when a token exists in localStorage.
// Restores the full user object (username, brand_color, storage, etc.)
// so the studio works correctly after a page refresh.
export const fetchUser = createAsyncThunk(
  "auth/fetchUser",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosInstance.get("/user");
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error));
    }
  },
);

// ── SLICE ─────────────────────────────────────────────────────────────────────
const authSlice = createSlice({
  name: "auth",
  initialState: {
    user:    readStoredUser(),
    token:   localStorage.getItem("token") || null,
    loading: Boolean(localStorage.getItem("token") && !readStoredUser()),
    error:   null,
  },
  reducers: {
    logout: (state) => {
      state.user  = null;
      state.token = null;
      localStorage.removeItem("token");
      persistUser(null);
    },
    clearError: (state) => {
      state.error = null;
    },
    // Used to update user fields without a full re-fetch
    // e.g. brand color change: dispatch(updateUser({ brand_color: "#EC4899" }))
    updateUser: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },
  extraReducers: (builder) => {
    builder

      .addCase(registerUser.pending,   (state) => { state.loading = true; state.error = null; })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user  = action.payload;
        state.token = localStorage.getItem("token") || state.token;
        persistUser(action.payload);
      })
      .addCase(registerUser.rejected,  (state, action) => { state.loading = false; state.error = action.payload; })

      .addCase(loginUser.pending,   (state) => { state.loading = true; state.error = null; })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user  = action.payload;
        // Also persist token in Redux so ProtectedRoute sees it immediately
        state.token = localStorage.getItem("token") || state.token;
        persistUser(action.payload);
      })
      .addCase(loginUser.rejected,  (state, action) => { state.loading = false; state.error = action.payload; })

      // ── Social Login ─────────────────────────────────────────────────────────
      .addCase(socialLogin.fulfilled, (state, action) => {
        state.loading = false;
        state.user    = action.payload.user;
        state.token   = action.payload.token;
        state.error   = null;
        localStorage.setItem("token", action.payload.token);
        persistUser(action.payload.user);
      })

      // ── Fetch User (on app load / refresh) ────────────────────────────────
      .addCase(fetchUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user    = action.payload;
        persistUser(action.payload);
      })
      .addCase(fetchUser.rejected, (state) => {
        // Token is invalid or expired — clear everything
        state.loading = false;
        state.user    = null;
        state.token   = null;
        localStorage.removeItem("token");
        persistUser(null);
      });
  },
});

export const { logout, clearError, updateUser } = authSlice.actions;
export default authSlice.reducer;
