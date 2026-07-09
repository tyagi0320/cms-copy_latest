import {
  Box,
  Button,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { Formik } from "formik";
import * as Yup from "yup";

import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import toast from "react-hot-toast";

import { authApi } from "../../api/authApi";

const validationSchema = Yup.object({
  otp: Yup.string()
    .length(6, "OTP must be 6 digits")
    .required("OTP required"),

  newPassword: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .matches(/[A-Z]/, "Password must contain at least one uppercase letter")
    .matches(/[a-z]/, "Password must contain at least one lowercase letter")
    .matches(/[0-9]/, "Password must contain at least one number")
    .matches(
      /[@$!%*?&#]/,
      "Password must contain at least one special character (@, $, !, %, *, ?, &, or #)"
    )
    .required("Password required"),

  confirmPassword: Yup.string()
    .oneOf([Yup.ref("newPassword")], "Passwords must match")
    .required("Confirm your password"),
});


export default function ResetPasswordForm() {
  const navigate = useNavigate();
  const location = useLocation();

  const email =
    location.state?.email ?? "";

  if (!email) {
    return (
      <Stack spacing={2}>
        <Typography variant="h6">
          Missing email address
        </Typography>

        <Button
          variant="contained"
          onClick={() =>
            navigate(
              "/auth/forgot-password"
            )
          }
        >
          Back
        </Button>
      </Stack>
    );
  }

  return (
    <Formik
      initialValues={{
        otp: "",
        newPassword: "",
        confirmPassword: "",
      }}
      validationSchema={validationSchema}
      onSubmit={async (
        values,
        { setSubmitting }
      ) => {
        try {
          console.log(
            "RESET PASSWORD REQUEST",
            {
              email,
              otp: values.otp,
            }
          );

          const response =
            await authApi.resetPassword(
              {
                email,
                otp: values.otp,
                new_password:
                  values.newPassword,
              }
            );

          console.log(
            "RESET PASSWORD RESPONSE",
            response.data
          );

          toast.success(
            "Password reset successful"
          );

          navigate("/auth/login");
        } catch (error: any) {
          console.error(
            "RESET PASSWORD ERROR",
            error?.response?.data
          );

          toast.error(
            error?.response?.data?.detail ||
              error?.response?.data
                ?.message ||
              "Password reset failed"
          );
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({
        values,
        errors,
        touched,
        handleChange,
        handleSubmit,
        isSubmitting,
      }) => (
        <Box
          component="form"
          onSubmit={handleSubmit}
        >
          <Stack spacing={3}>
            <Typography
              variant="h4"
              textAlign="center"
            >
              Reset Password
            </Typography>

            <Typography
              textAlign="center"
              color="text.secondary"
            >
              {email}
            </Typography>

            <TextField
              label="OTP"
              name="otp"
              fullWidth
              value={values.otp}
              onChange={handleChange}
              error={
                touched.otp &&
                Boolean(errors.otp)
              }
              helperText={
                touched.otp
                  ? errors.otp
                  : ""
              }
            />

            <TextField
              label="New Password"
              type="password"
              name="newPassword"
              fullWidth
              autoComplete="new-password"
              value={
                values.newPassword
              }
              onChange={handleChange}
              error={
                touched.newPassword &&
                Boolean(
                  errors.newPassword
                )
              }
              helperText={
                touched.newPassword
                  ? errors.newPassword
                  : ""
              }
            />

            <TextField
              label="Confirm Password"
              type="password"
              name="confirmPassword"
              fullWidth
              autoComplete="new-password"
              value={
                values.confirmPassword
              }
              onChange={handleChange}
              error={
                touched.confirmPassword &&
                Boolean(
                  errors.confirmPassword
                )
              }
              helperText={
                touched.confirmPassword
                  ? errors.confirmPassword
                  : ""
              }
            />

            <Button
              variant="contained"
              type="submit"
              disabled={isSubmitting}
            >
              Reset Password
            </Button>
          </Stack>
        </Box>
      )}
    </Formik>
  );
}