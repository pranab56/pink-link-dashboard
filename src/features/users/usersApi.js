import { baseApi } from "../../utils/apiBaseQuery";


export const usersApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAllUser: builder.query({
            query: (page = 1) => ({
                url: `/users/all-users?page=${page}`,
                method: "GET",

            }),
            providesTags: ["users"]
        }),

        getAllUsersList: builder.query({
            query: (limit = 1000) => ({
                url: `/users/all-users?limit=${limit}`,
                method: "GET",
            }),
            providesTags: ["users"]
        }),

        getSingleUser: builder.query({
            query: (id) => ({
                url: `/users/${id}`,
                method: "GET",
            }),
            providesTags: ["users"]
        }),


        blockUser: builder.mutation({
            query: (id) => ({
                url: `/users/blocked/${id}`,
                method: "PATCH",
            }),
            invalidatesTags: ["users"]
        }),

    }),
});

// Export hooks
export const {
    useGetAllUserQuery,
    useGetAllUsersListQuery,
    useGetSingleUserQuery,
    useBlockUserMutation
} = usersApi;
