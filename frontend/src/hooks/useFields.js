import { useState, useEffect } from 'react';
import { getFields } from '@/lib/api';

export default function useFields() {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    getFields()
      .then((data) => { if (mounted) setFields(data); })
      .catch((err) => { if (mounted) setError(err); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  return { fields, loading, error };
}
