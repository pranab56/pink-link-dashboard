import { baseApi } from "../../utils/apiBaseQuery";

export const employeeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    addPermissionByRole: builder.mutation({
      query: (data) => ({
        url: "/rolePermission/create",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["employee"],
    }),

    addEmployee: builder.mutation({
      query: (data) => ({
        url: "/users/add-employee",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["employee", "users"],
    }),

    getRolePermission: builder.query({
      query: (params = {}) => ({
        url: "/rolePermission",
        method: "GET",
        params,
      }),
      providesTags: ["employee"],
    }),

    getSingleRolePermission: builder.query({
      query: (id) => ({
        url: `/rolePermission/${id}`,
        method: "GET",
      }),
      providesTags: ["employee"],
    }),
  }),
});

export const {
  useAddEmployeeMutation,
  useAddPermissionByRoleMutation,
  useGetRolePermissionQuery,
  useGetSingleRolePermissionQuery,
} = employeeApi;
