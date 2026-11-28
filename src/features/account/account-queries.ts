/** Server data for the signed-in user (name for the Home greeting). */
import { useQuery } from '@tanstack/react-query';

import { fetchCurrentUser } from '@/api/mock';

export const accountQueryKeys = {
  currentUser: ['account', 'current-user'] as const,
};

export function useCurrentUser() {
  return useQuery({
    queryKey: accountQueryKeys.currentUser,
    queryFn: fetchCurrentUser,
  });
}
