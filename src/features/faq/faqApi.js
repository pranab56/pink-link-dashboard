import { baseApi } from "../../utils/apiBaseQuery";


export const faqApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        createFaq: builder.mutation({
            query: (data) => ({
                url: "/faq/create-faq",
                method: "POST",
                body: data
            }),
            invalidatesTags: ["faq"]
        }),

        updateFaq: builder.mutation({
            query: ({ id, data }) => ({
                url: `/faq/${id}`,
                method: "PATCH",
                body: data
            }),
            invalidatesTags: ["faq"]
        }),

        getAllFaq: builder.query({
            query: ({ page = 1 }) => ({
                url: `/faq?page=${page}`,
                method: "GET",
            }),
            providesTags: ["faq"]
        }),

        deleteFaq: builder.mutation({
            query: ({ id }) => ({
                url: `/faq/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["faq"]
        }),
    }),
});

// Export hooks
export const {
    useCreateFaqMutation,
    useUpdateFaqMutation,
    useGetAllFaqQuery,
    useDeleteFaqMutation
} = faqApi;
