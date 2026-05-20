import { baseApi } from "../../utils/apiBaseQuery";


export const transactionsApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getEarning: builder.query({
            query: () => ({
                url: "/payment",
                method: "GET",
            }),
            providesTags: ["transaction"]
        }),
    }),
});

// Export hooks
export const {
    useGetEarningQuery
} = transactionsApi;
