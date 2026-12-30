import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AxiosInstance } from 'axios';

import { updateProfileApi } from '../../api/http';
import type { ProfileInput, User } from '../../api/schemas';
import { useAuthStore } from '../../state';
import { authKeys } from '../query-keys';

export function useUpdateProfileMutation(client: AxiosInstance) {
  const queryClient = useQueryClient();

  return useMutation<User, Error, Partial<ProfileInput>>({
    mutationFn: (patch) => updateProfileApi(client, patch),
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me(), user);
      useAuthStore.getState().updateProfile(user);
    },
  });
}
