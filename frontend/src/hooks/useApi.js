// Loads data for a page and keeps its three states: loading, error, data.
//   const { data, loading, error, reload } = useApi(getMyRequests);
// If load is written inside a component, wrap it in useCallback; otherwise it would be a new
// function on every render and the data would be requested again and again.
import { useCallback, useEffect, useState } from 'react';

export default function useApi(load) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let current = true; // becomes false when a newer request has started
    load().then(
      (data) => current && setState({ data, error: null, loading: false }),
      (error) => current && setState({ data: null, error, loading: false }),
    );
    return () => {
      current = false;
    };
  }, [load, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}
