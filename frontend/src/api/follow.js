import axiosInstance from './axios';

// Follow API endpoints
export const followAPI = {
  // Follow a user
  follow: async (userId) => {
    const response = await axiosInstance.post(`/follow/${userId}`);
    return response.data;
  },

  // Unfollow a user
  unfollow: async (userId) => {
    const response = await axiosInstance.delete(`/unfollow/${userId}`);
    return response.data;
  },

  // Toggle follow/unfollow
  toggle: async (userId) => {
    const response = await axiosInstance.post(`/follow/${userId}/toggle`);
    return response.data;
  },

  // Check if current user follows a specific user
  isFollowing: async (userId) => {
    const response = await axiosInstance.get(`/is-following/${userId}`);
    return response.data;
  },

  // Get followers count for a user
  getFollowersCount: async (userId) => {
    const response = await axiosInstance.get(`/follow/${userId}/followers-count`);
    return response.data;
  },

  // Get following count for a user
  getFollowingCount: async (userId) => {
    const response = await axiosInstance.get(`/follow/${userId}/following-count`);
    return response.data;
  },

  // Get list of followers for the current user
  getFollowers: async () => {
    const response = await axiosInstance.get('/user/followers');
    return response.data;
  },

  // Get list of users that current user follows
  getFollowing: async () => {
    const response = await axiosInstance.get('/user/following');
    return response.data;
  },

  // Get suggested users to follow
  getSuggestedUsers: async () => {
    const response = await axiosInstance.get('/suggested-users');
    return response.data;
  }
};
