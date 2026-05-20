import { baseApi } from "../../utils/apiBaseQuery";


export const authApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Login
        login: builder.mutation({
            query: (credentials) => ({
                url: "/auth/login",
                method: "POST",
                body: credentials,
            }),
            invalidatesTags: ["profile", "employee", "users"],
        }),

        forgotEmail: builder.mutation({
            query: (forgotEmail) => ({
                url: "/auth/forgot-password-otp",
                method: "POST",
                body: forgotEmail,
            }),
        }),

        verifyEmail: builder.mutation({
            query: ({ token, otp }) => ({
                url: "/users/verify-otp",
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    token: `${token}`
                },
                body: { otp: otp },
            }),
        }),

        resendOTP: builder.mutation({
            query: () => ({
                url: "/auth/resend-otp",
                method: "POST",
            }),
        }),

        resetPassword: builder.mutation({
            query: ({ token, newPassword, confirmPassword }) => ({
                url: "/auth/forgot-password-reset",
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    token: `${token}`
                },
                body: {
                    newPassword: newPassword,
                    confirmPassword: confirmPassword,
                },
            }),
        }),
    }),
});

// Export hooks
export const {
    useLoginMutation,
    useForgotEmailMutation,
    useVerifyEmailMutation,
    useResendOTPMutation,
    useResetPasswordMutation,
} = authApi;
