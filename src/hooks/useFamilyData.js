import { useEffect, useState } from 'react';
import { familyMembers } from '../data/familyData';
import { fetchFamily } from '../services/api';

/**
 * Returns the family members. Uses the bundled sample data by default.
 * Set VITE_USE_API=true (and run the Node server) to load members from /api/family instead.
 */
export default function useFamilyData() {
  const [people, setPeople] = useState(familyMembers);

  useEffect(() => {
    if (import.meta.env.VITE_USE_API !== 'true') return undefined;
    let cancelled = false;
    fetchFamily()
      .then((data) => !cancelled && Array.isArray(data) && data.length && setPeople(data))
      .catch(() => {}); // keep sample data if the API is unavailable
    return () => { cancelled = true; };
  }, []);

  return people;
}
