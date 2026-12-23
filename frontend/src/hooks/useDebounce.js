// Returns the value only after the user has stopped typing for a moment, so a search sends
// one request to the API instead of one request per letter.
import { useEffect, useState } from 'react';

export default function useDebounce(value, delayMs = 300) {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return settled;
}
