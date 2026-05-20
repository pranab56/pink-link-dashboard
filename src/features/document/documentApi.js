import { baseApi } from "../../utils/apiBaseQuery";


export const documentApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        createDocument: builder.mutation({
            query: (data) => ({
                url: "/setting",
                method: "PATCH",
                body: data
            }),
            invalidatesTags: ["document"]
        }),

        getDocument: builder.query({
            query: ({ name }) => ({
                url: `/setting?name=${name}`,
                method: "GET",
            }),
            providesTags: ["document"]
        }),

    }),
});

// Export hooks
export const {
    useCreateDocumentMutation,
    useGetDocumentQuery
} = documentApi;
