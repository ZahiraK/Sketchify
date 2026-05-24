import React, { useState, useEffect } from 'react';
import { followAPI } from "../../api/follow";
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import landingService from '../../api/landingService';

const FollowButton = ({ userId, initialFollowing = false, className = '', size = 'md', showIcon = true }) => {
  const { t } = useTranslation();
  const { user } = useSelector((state) => state.auth);
  const [isFollowing, setIsFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsFollowing(initialFollowing);
  }, [initialFollowing]);

  const handleToggleFollow = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (loading) return;

    setLoading(true);
    try {
      const response = await followAPI.toggle(userId);
      
      if (response.is_following !== undefined) {
        setIsFollowing(response.is_following);
        if (user?.id) {
          landingService.clearLandingCache(user.id);
        }
      }
    } catch (error) {
      console.error('Failed to toggle follow:', error);
    } finally {
      setLoading(false);
    }
  };

  const sizeClasses = {
    sm: 'px-3 py-1 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-3 text-base'
  };

  const buttonClasses = `
    ${sizeClasses[size] || sizeClasses.md}
    ${className}
    rounded-md font-medium transition-all duration-200
    ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'}
    ${!className.includes('bg-') ? (isFollowing ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' : 'bg-indigo-500 text-white hover:bg-indigo-600') : ''}
  `;

  return (
    <button
      onClick={handleToggleFollow}
      disabled={loading}
      className={buttonClasses.trim()}
    >
      {loading ? (
        <span className="flex items-center justify-center">
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C4.586 0 2.292.586 2 1.415v2.17c0 1.877 1.13 3.415 2.828 3.415V12a8 8 0 018-8z"></path>
          </svg>
          {size === 'sm' ? '' : t('common.processing')}
        </span>
      ) : isFollowing ? (
        <span className="flex items-center justify-center">
          {showIcon && (
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          )}
          {t('user.following')}
        </span>
      ) : (
        <span className="flex items-center justify-center">
          {showIcon && (
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          )}
          {t('user.follow')}
        </span>
      )}
    </button>
  );
};

export default FollowButton;
