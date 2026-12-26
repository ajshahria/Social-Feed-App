import { baseApi } from './baseApi';
import type { UserProfileResponse } from '../../types';

export const userApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUserProfile: builder.query<UserProfileResponse['data'], string>({
      query: (id) => ({ url: `/user/${id}`, method: 'GET' }),
      transformResponse: (response: UserProfileResponse) => response.data,
      providesTags: (_result, _err, id) => [{ type: 'User', id }],
    }),
  }),
});

export const { useGetUserProfileQuery } = userApi;
