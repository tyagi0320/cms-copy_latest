import {
  Box,
  Button,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import { Formik } from "formik";
import * as Yup from "yup";

import toast from "react-hot-toast";

import { useNavigate } from "react-router-dom";

import { authApi } from "../../api/authApi";

const validationSchema = Yup.object({
  email: Yup.string()
    .email("Invalid email")
    .required("Email is required"),
});

export default function ForgotPasswordForm() {
  const navigate = useNavigate();

  return (
    <Formik
      initialValues={{
        email: "",
      }}
      validationSchema={validationSchema}
      onSubmit={async (
        values,
        { setSubmitting }
      ) => {
        try {
          console.log(
            "FORGOT PASSWORD REQUEST",
            values
          );

          const response =
            await authApi.forgotPassword({
              email: values.email,
            });

          console.log(
            "FORGOT PASSWORD RESPONSE",
            response.data
          );

          toast.success("OTP sent");

          navigate(
            "/auth/reset-password",
            {
              state: {
                email: values.email,
              },
            }
          );
        } catch (error: any) {
          console.error(
            "FORGOT PASSWORD ERROR",
            error?.response?.data
          );

          toast.error(
            error?.response?.data?.detail ||
              error?.response?.data?.message ||
              "Failed to send OTP"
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
              Change Password
            </Typography>

            <TextField
              label="Email"
              name="email"
              fullWidth
              value={values.email}
              onChange={handleChange}
              error={
                touched.email &&
                Boolean(errors.email)
              }
              helperText={
                touched.email
                  ? errors.email
                  : ""
              }
            />

            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
            >
              Send OTP
            </Button>
          </Stack>
        </Box>
      )}
    </Formik>
  );
}