import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../../api/axios";

// ── Async Thunks ──────────────────────────────────────────────────────────────

export const fetchSketchbooks = createAsyncThunk(
  "sketchbooks/fetchAll",
  async ({ category = "", sort = "recently_opened", page = 1 } = {}, { rejectWithValue }) => {
    try {
      const params = { sort, page };
      if (category) params.category = category;
      const res = await axiosInstance.get("/artist/sketchbooks", { params });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to load sketchbooks");
    }
  }
);

export const createSketchbook = createAsyncThunk(
  "sketchbooks/create",
  async (formData, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post("/artist/sketchbooks", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data.sketchbook;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to create sketchbook");
    }
  }
);

export const updateSketchbook = createAsyncThunk(
  "sketchbooks/update",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.put(`/artist/sketchbooks/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data.sketchbook;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update sketchbook");
    }
  }
);

export const deleteSketchbook = createAsyncThunk(
  "sketchbooks/delete",
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/artist/sketchbooks/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to delete sketchbook");
    }
  }
);

export const archiveSketchbook = createAsyncThunk(
  "sketchbooks/archive",
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.patch(`/artist/sketchbooks/${id}/archive`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to archive sketchbook");
    }
  }
);

export const fetchArchivedSketchbooks = createAsyncThunk(
  "sketchbooks/fetchArchived",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get("/artist/sketchbooks/archived");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to load archived sketchbooks");
    }
  }
);

// ── Slice ─────────────────────────────────────────────────────────────────────

const sketchbookSlice = createSlice({
  name: "sketchbooks",

  initialState: {
    // Main collection list
    items: [],
    pagination: {
      current_page: 1,
      last_page: 1,
      total: 0,
    },

    // Archived list
    archived: [],

    // Active filters — kept in Redux so switching tabs doesn't reset state
    activeCategory: "",
    activeSort: "recently_opened",

    // Loading states — separate per action
    loading: {
      fetch:    false,
      create:   false,
      update:   false,
      delete:   false,
      archive:  false,
      archived: false,
    },

    error: null,
  },

  reducers: {
    // Update filter without refetching — component triggers fetchSketchbooks separately
    setCategory: (state, action) => {
      state.activeCategory = action.payload;
    },
    setSort: (state, action) => {
      state.activeSort = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {

    // ── Fetch all ────────────────────────────────────────────────────────────
    builder
      .addCase(fetchSketchbooks.pending, (state) => {
        state.loading.fetch = true;
        state.error = null;
      })
      .addCase(fetchSketchbooks.fulfilled, (state, action) => {
        state.loading.fetch = false;
        state.items = action.payload.data;
        state.pagination = {
          current_page: action.payload.current_page,
          last_page:    action.payload.last_page,
          total:        action.payload.total,
        };
      })
      .addCase(fetchSketchbooks.rejected, (state, action) => {
        state.loading.fetch = false;
        state.error = action.payload;
      });

    // ── Create ───────────────────────────────────────────────────────────────
    builder
      .addCase(createSketchbook.pending, (state) => {
        state.loading.create = true;
        state.error = null;
      })
      .addCase(createSketchbook.fulfilled, (state, action) => {
        state.loading.create = false;
        // Prepend new sketchbook to the top of the list
        state.items.unshift(action.payload);
      })
      .addCase(createSketchbook.rejected, (state, action) => {
        state.loading.create = false;
        state.error = action.payload;
      });

    // ── Update ───────────────────────────────────────────────────────────────
    builder
      .addCase(updateSketchbook.pending, (state) => {
        state.loading.update = true;
        state.error = null;
      })
      .addCase(updateSketchbook.fulfilled, (state, action) => {
        state.loading.update = false;
        // Replace the updated item in the list
        const index = state.items.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) state.items[index] = action.payload;
      })
      .addCase(updateSketchbook.rejected, (state, action) => {
        state.loading.update = false;
        state.error = action.payload;
      });

    // ── Delete ───────────────────────────────────────────────────────────────
    builder
      .addCase(deleteSketchbook.pending, (state) => {
        state.loading.delete = true;
        state.error = null;
      })
      .addCase(deleteSketchbook.fulfilled, (state, action) => {
        state.loading.delete = false;
        state.items = state.items.filter((s) => s.id !== action.payload);
      })
      .addCase(deleteSketchbook.rejected, (state, action) => {
        state.loading.delete = false;
        state.error = action.payload;
      });

    // ── Archive ──────────────────────────────────────────────────────────────
    builder
      .addCase(archiveSketchbook.pending, (state) => {
        state.loading.archive = true;
        state.error = null;
      })
      .addCase(archiveSketchbook.fulfilled, (state, action) => {
        state.loading.archive = false;
        // Remove from active list — it moves to archived
        state.items = state.items.filter((s) => s.id !== action.payload);
      })
      .addCase(archiveSketchbook.rejected, (state, action) => {
        state.loading.archive = false;
        state.error = action.payload;
      });

    // ── Fetch archived ───────────────────────────────────────────────────────
    builder
      .addCase(fetchArchivedSketchbooks.pending, (state) => {
        state.loading.archived = true;
        state.error = null;
      })
      .addCase(fetchArchivedSketchbooks.fulfilled, (state, action) => {
        state.loading.archived = false;
        state.archived = action.payload.data;
      })
      .addCase(fetchArchivedSketchbooks.rejected, (state, action) => {
        state.loading.archived = false;
        state.error = action.payload;
      });
  },
});

// ── Exports ───────────────────────────────────────────────────────────────────

export const { setCategory, setSort, clearError } = sketchbookSlice.actions;

// Selectors
export const selectSketchbooks     = (state) => state.sketchbooks.items;
export const selectSketchbookLoading = (state) => state.sketchbooks.loading;
export const selectSketchbookError  = (state) => state.sketchbooks.error;
export const selectPagination       = (state) => state.sketchbooks.pagination;
export const selectArchivedSketchbooks = (state) => state.sketchbooks.archived;
export const selectActiveCategory   = (state) => state.sketchbooks.activeCategory;
export const selectActiveSort       = (state) => state.sketchbooks.activeSort;

export default sketchbookSlice.reducer;