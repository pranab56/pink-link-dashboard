import { baseApi } from "../../utils/apiBaseQuery";


export const postsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getPostReport: builder.query({
            query: ({ page }) => ({
                url: `/postReport?page=${page}`,
                method: "GET",
            }),
            providesTags: ["postReport"]
        }),

        getSinglePostReport: builder.query({
            query: ({ id }) => ({
                url: `/postReport/${id}`,
                method: "GET",
            }),
            providesTags: ["postReport"]
        }),

        removePostReport: builder.mutation({
            query: ({ id }) => ({
                url: `/postReport/${id}`,
                method: "DELETE",
                headers: {
                    "x-delete-mode": "soft-delete"
                },
            }),
            invalidatesTags: ["postReport"]
        }),

    }),
});

// Export hooks
export const {
    useGetPostReportQuery,
    useGetSinglePostReportQuery,
    useRemovePostReportMutation
} = postsApi;
