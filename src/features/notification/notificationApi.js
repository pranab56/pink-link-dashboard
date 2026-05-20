import { baseApi } from "../../utils/apiBaseQuery";


export const notificationApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getNotificationAll: builder.query({
            query: () => ({
                url: "/notification/admin-all",
                method: "GET",
            }),
            providesTags: ["notification"]
        }),

        readNotification: builder.mutation({
            query: ({ notificationId }) => ({
                url: `/notification/read/${notificationId}`,
                method: "PATCH",
            }),
            invalidatesTags: ["notification"]
        }),

        readAllNotification: builder.mutation({
            query: () => ({
                url: "/notification/all-read",
                method: "POST",
            }),
            invalidatesTags: ["notification"]
        }),


    }),
});

export const {
    useGetNotificationAllQuery,
    useReadNotificationMutation,
    useReadAllNotificationMutation
} = notificationApi;
