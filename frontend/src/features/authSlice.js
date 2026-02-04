import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_URL = "http://localhost:5000";

// 1. ADVANCED REGISTER (Unique Check + Generate Code)
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      const existingUsers = await axios.get(`${API_URL}/users`);
      const emailTaken = existingUsers.data.find((u) => u.email === userData.email);
      const usernameTaken = existingUsers.data.find((u) => u.username === userData.username);

      if (emailTaken) return rejectWithValue("Cet email est déjà utilisé.");
      if (usernameTaken) return rejectWithValue("Ce nom d'utilisateur est déjà pris.");

      const newUser = {
        username: userData.username,
        email: userData.email,
        password_hash: userData.password, 
        is_artist: false,
        is_admin: false,
        balance: 0.0,
        is_verified: false, // 🚨 Unverified by default!
        created_at: new Date().toISOString(),
      };

      const userResponse = await axios.post(`${API_URL}/users`, newUser);

      // Generate a 6-digit Verification Code
      const code = Math.floor(100000 + Math.random() * 900000).toString(); 
      await axios.post(`${API_URL}/verification_tokens`, {
        email: userData.email,
        code: code,
        expires_at: new Date(Date.now() + 15 * 60000).toISOString(),
      });

      console.log(`📧 EMAIL SENT to ${userData.email}: Your code is ${code}`);
      return userResponse.data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// 2. STANDARD LOGIN
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (creds, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_URL}/users?email=${creds.email}&password_hash=${creds.password}`);
      const user = response.data[0];

      if (!user) return rejectWithValue("Email ou mot de passe incorrect.");
      if (!user.is_verified) return rejectWithValue("Veuillez vérifier votre email avant de vous connecter.");

      return user;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// 3. SOCIAL LOGIN (Google & Apple - Auto Verified)
export const socialLogin = createAsyncThunk(
  "auth/socialLogin",
  async (providerData, { rejectWithValue }) => {
    try {
      const existingUser = await axios.get(`${API_URL}/users?email=${providerData.email}`);

      if (existingUser.data.length > 0) {
        return existingUser.data[0]; // USER EXISTS: Log in instantly
      } else {
        const newUser = {
          username: providerData.username,
          email: providerData.email,
          password_hash: null,
          is_artist: false,
          is_admin: false,
          balance: 0.0,
          is_verified: true, // ✅ Auto-verified by Google/Apple!
          created_at: new Date().toISOString(),
        };

        const createResponse = await axios.post(`${API_URL}/users`, newUser);
        return createResponse.data;
      }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// 4. REDUX STATE MANAGEMENT
const authSlice = createSlice({
  name: "auth",
  initialState: { user: null, loading: false, error: null },
  reducers: {
    logout: (state) => { state.user = null; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(registerUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(registerUser.fulfilled, (state, action) => { state.loading = false; state.user = action.payload; })
      .addCase(registerUser.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      // Login
      .addCase(loginUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loginUser.fulfilled, (state, action) => { state.loading = false; state.user = action.payload; })
      .addCase(loginUser.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      // Social Login
      .addCase(socialLogin.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(socialLogin.fulfilled, (state, action) => { state.loading = false; state.user = action.payload; })
      .addCase(socialLogin.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;