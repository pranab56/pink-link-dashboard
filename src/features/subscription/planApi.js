import { baseApi } from "../../utils/apiBaseQuery";


export const planApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        createPlan: builder.mutation({
            query: (data) => ({
                url: "/package/create-package",
                method: "POST",
                body: data
            }),
            invalidatesTags: ["plan"]
        }),

        updatePlan: builder.mutation({
            query: ({ id, data }) => ({
                url: `/package/${id}`,
                method: "PATCH",
                body: data
            }),
            invalidatesTags: ["plan"]
        }),

        deletePlan: builder.mutation({
            query: (id) => ({
                url: `/package/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["plan"]
        }),

        getAllPlans: builder.query({
            query: () => ({
                url: "/package",
                method: "GET",
            }),
            providesTags: ["plan"]
        }),

        getSinglePlan: builder.query({
            query: (id) => ({
                url: `/package/${id}`,
                method: "GET",
            }),
            providesTags: ["plan"]
        }),
    }),
});

export const {
    useGetAllPlansQuery,
    useGetSinglePlanQuery,
    useCreatePlanMutation,
    useUpdatePlanMutation,
    useDeletePlanMutation
} = planApi;
