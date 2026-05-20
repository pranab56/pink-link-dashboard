import { baseApi } from "../../utils/apiBaseQuery";


export const supportApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getAllSupport: builder.query({
            query: () => ({
                url: "/support",
                method: "GET",
            }),
            providesTags: ["support"]
        }),
    }),
});

// Export hooks
export const {
    useGetAllSupportQuery
} = supportApi;
