import { useCallback, useEffect, useState } from 'react';

/** Runs an async loader and exposes { data, error, loading, reload }. */
export function useAsync(loader, deps) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [version, setVersion] = useState(0);
  const key = JSON.stringify(deps);

  useEffect(() => {
    let active = true;
    setState((s) => ({ ...s, loading: true, error: null, data: s.key === key ? s.data : null }));
    loader().then(
      (data) => active && setState({ data, error: null, loading: false, key }),
      (error) => active && setState({ data: null, error, loading: false, key }),
    );
    return () => { active = false; };
  }, [key, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}
