import { baseApi } from './baseApi';
import type { SearchPostsResponse } from '../../types';

export const searchApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    searchPosts: builder.query<SearchPostsResponse, string>({
      query: (q) => ({ url: '/posts/search', params: { q } }),
    }),
  }),
});

export const { useSearchPostsQuery } = searchApi;
