import { baseApi } from "../../utils/apiBaseQuery";


export const profileApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getProfile: builder.query({
            query: () => ({
                url: "/users/my-profile",
                method: "GET",
            }),
            providesTags: ["profile"]
        }),
        updateProfile: builder.mutation({
            query: (data) => ({
                url: "/users/update-my-profile",
                method: "PATCH",
                body: data
            }),
            invalidatesTags: ["profile"]
        }),

        changePassword: builder.mutation({
            query: (data) => ({
                url: "/auth/change-password",
                method: "POST",
                body: data
            }),
            invalidatesTags: ["profile"]
        }),
    }),
});

// Export hooks
export const {
    useGetProfileQuery,
    useUpdateProfileMutation,
    useChangePasswordMutation
} = profileApi;
