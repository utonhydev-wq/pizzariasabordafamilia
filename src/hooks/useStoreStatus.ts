import { useEffect, useState } from 'react';
import { getStoreStatus, type StoreStatus } from '../utils/storeHours';

export function useStoreStatus(): StoreStatus {
  const [status, setStatus] = useState<StoreStatus>(() => getStoreStatus());

  useEffect(() => {
    const update = () => setStatus(getStoreStatus());
    const intervalId = window.setInterval(update, 30_000);
    return () => window.clearInterval(intervalId);
  }, []);

  return status;
}
