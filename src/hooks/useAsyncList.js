import { useCallback, useEffect, useRef, useState } from 'react';

export default function useAsyncList(loadItems, errorMessage) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const mountedRef = useRef(false);
  const requestIdRef = useRef(0);

  const reload = useCallback(async (showLoading = true) => {
    const requestId = ++requestIdRef.current;
    if (showLoading) {
      setLoading(true);
      setError('');
    }
    try {
      const response = await loadItems();
      if (mountedRef.current && requestId === requestIdRef.current) {
        setItems(Array.isArray(response.data) ? response.data : []);
      }
    } catch (loadError) {
      if (mountedRef.current && requestId === requestIdRef.current) {
        setError(loadError.message || errorMessage);
      }
    } finally {
      if (mountedRef.current && requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [loadItems, errorMessage]);

  useEffect(() => {
    mountedRef.current = true;
    const timer = setTimeout(() => {
      if (mountedRef.current) void reload();
    }, 0);
    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
      clearTimeout(timer);
    };
  }, [reload]);

  return { items, setItems, loading, error, reload };
}

