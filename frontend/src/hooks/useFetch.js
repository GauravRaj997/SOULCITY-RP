import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

/**
 * Custom hook for fetching data from API
 * @param {string} url - API endpoint URL
 * @param {object} options - Additional options (headers, params, etc.)
 * @returns {object} - { data, loading, error, refetch, setData }
 */
export const useFetch = (url, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch data function
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get(url, options);

      if (response.data.success) {
        setData(response.data.data || response.data);
      } else {
        setError(response.data.message || 'Failed to fetch data');
        toast.error(response.data.message || 'Failed to fetch data');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch data';
      setError(errorMessage);
      
      // Only show toast for non-404 errors
      if (err.response?.status !== 404) {
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount and when URL changes
  useEffect(() => {
    if (url) {
      fetchData();
    }
  }, [url]);

  // Refetch function
  const refetch = () => {
    if (url) {
      fetchData();
    }
  };

  return {
    data,
    loading,
    error,
    refetch,
    setData,
  };
};