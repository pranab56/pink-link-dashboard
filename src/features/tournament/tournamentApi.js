import { baseApi } from "../../utils/apiBaseQuery";


export const courseApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getTournaments: builder.query({
            query: ({ page }) => ({
                url: `/tournament?page=${page}`,
                method: "GET",
            }),
            providesTags: ["tournament"]
        }),

        getSingleTournaments: builder.query({
            query: ({ id }) => ({
                url: `/tournament/${id}`,
                method: "GET",
            }),
            providesTags: ["tournament"]
        }),
    }),
});

// Export hooks
export const {
    useGetTournamentsQuery,
    useGetSingleTournamentsQuery
} = courseApi;
