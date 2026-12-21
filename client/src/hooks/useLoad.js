import { useCallback, useEffect, useState } from 'react';

// Runs an async loader when the page appears and whenever `deps` change.
// Returns { data, error, loading, reload }. `loading` is true until the first answer;
// after that the previous data stays on screen while newer data is fetched.
export default function useLoad(loader, deps) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let ignore = false;
    loader()
      .then((data) => {
        if (!ignore) setState({ data, error: '', loading: false });
      })
      .catch((err) => {
        if (!ignore) setState({ data: null, error: err.message, loading: false });
      });

    // If the page changes before the answer arrives, ignore the old answer
    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
