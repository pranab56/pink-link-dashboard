import { baseApi } from "../../utils/apiBaseQuery";


export const overviewApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getOverviewAll: builder.query({
            query: () => ({
                url: "/payment/overview-all",
                method: "GET",
            }),
            providesTags: ["overview"]
        }),
    }),
});

// Export hooks
export const {
    useGetOverviewAllQuery
} = overviewApi;
