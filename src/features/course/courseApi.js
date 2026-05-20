import { baseApi } from "../../utils/apiBaseQuery";


export const courseApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        createCourse: builder.mutation({
            query: (data) => ({
                url: "/course/create-course",
                method: "POST",
                body: data,
            }),
            invalidatesTags: ["course"]
        }),

        editCourse: builder.mutation({
            query: ({ id, data }) => ({
                url: `/course/${id}`,
                method: "PATCH",
                body: data,
            }),
            invalidatesTags: ["course"]
        }),

        getCourses: builder.query({
            query: () => ({
                url: "/course",
                method: "GET",
            }),
            providesTags: ["course"]
        }),

        deleteCourse: builder.mutation({
            query: (id) => ({
                url: `/course/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["course"]
        }),
    }),
});

// Export hooks
export const {
    useCreateCourseMutation,
    useGetCoursesQuery,
    useEditCourseMutation,
    useDeleteCourseMutation
} = courseApi;
