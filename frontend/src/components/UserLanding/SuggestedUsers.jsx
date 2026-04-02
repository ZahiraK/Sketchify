import React, { useState, useEffect } from 'react';
import { followAPI } from '../../api/follow';
import FollowButton from './FollowButton';
import { getImageUrl } from '../../utils/imageUrl';

const SuggestedUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSuggestedUsers = async () => {
      try {
        setLoading(true);
        const response = await followAPI.getSuggestedUsers();
        
        if (response.success) {
          setUsers(response.data);
        } else {
          setError('Failed to load suggested users');
        }
      } catch (err) {
        setError('Failed to load suggested users');
        console.error('Error fetching suggested users:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSuggestedUsers();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-gray-500">Loading suggested users...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-gray-500">No suggested users available</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {users.map((user) => (
        <div key={user.id} className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            <img
              src={getImageUrl(user.avatar_url) || `https://i.pravatar.cc/150?u=${user.username}`}
              alt={user.display_name || user.username}
              className="w-12 h-12 rounded-full object-cover"
            />
            <div>
              <h3 className="font-semibold text-gray-900">
                {user.display_name || user.username}
              </h3>
              <p className="text-sm text-gray-500">@{user.username}</p>
              <div className="flex items-center space-x-4 mt-1">
                <span className="text-sm text-gray-400">
                  {user.followers_count || 0} followers
                </span>
                <span className="text-sm text-gray-400">
                  {user.following_count || 0} following
                </span>
              </div>
            </div>
          </div>
          
          <FollowButton 
            userId={user.id} 
            initialFollowing={false} // Suggested users are not followed by default
            size="sm"
            className="ml-4"
          />
        </div>
      ))}
    </div>
  );
};

export default SuggestedUsers;
