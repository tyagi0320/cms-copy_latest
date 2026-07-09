// src/components/auth/VerifyOtpForm.tsx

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
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import toast from "react-hot-toast";

import { authApi } from "../../api/authApi";

const validationSchema = Yup.object({
  otp: Yup.string()
    .length(6, "OTP must be 6 digits")
    .required("OTP is required"),
});

export default function VerifyOtpForm() {
  const navigate = useNavigate();

  const [searchParams] =
    useSearchParams();

  const email =
    searchParams.get("email") ?? "";

  if (!email) {
    return (
      <Typography
        color="error"
        sx={{ textAlign: "center" }}
      >
        Missing email address.
        Please register again.
      </Typography>
    );
  }

  return (
    <Formik
      initialValues={{
        otp: "",
      }}
      validationSchema={validationSchema}
      onSubmit={async (
        values,
        { setSubmitting }
      ) => {
        try {
          await authApi.verifyOtp({
            email,
            otp: values.otp,
          });

          toast.success(
            "Account verified successfully"
          );

          navigate("/auth/login");
        } catch (error: any) {
          console.error(
            error?.response?.data
          );

          toast.error(
            error?.response?.data
              ?.detail ||
              "OTP verification failed"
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
      }) => (
        <Box
          component="form"
          onSubmit={handleSubmit}
        >
          <Stack spacing={3}>
            <Typography
              variant="h4"
              sx={{
                textAlign: "center",
              }}
            >
              Verify OTP
            </Typography>

            <Typography
              sx={{
                textAlign: "center",
              }}
            >
              {email}
            </Typography>

            <TextField
              label="OTP"
              name="otp"
              value={values.otp}
              onChange={
                handleChange
              }
              error={
                touched.otp &&
                Boolean(
                  errors.otp
                )
              }
              helperText={
                touched.otp
                  ? errors.otp
                  : ""
              }
              fullWidth
            />

            <Button
              variant="contained"
              type="submit"
            >
              Verify
            </Button>

            <Button
              type="button"
              onClick={async () => {
                try {
                  await authApi.resendOtp(
                    email
                  );

                  toast.success(
                    "OTP resent"
                  );
                } catch (error: any) {
                  toast.error(
                    error?.response?.data
                      ?.detail ||
                      "Failed to resend OTP"
                  );
                }
              }}
            >
              Resend OTP
            </Button>
          </Stack>
        </Box>
      )}
    </Formik>
  );
}