import {
  Box,
  Button,
  Stack,
  TextField,
  Typography,
  useTheme,
  alpha,
  InputAdornment,
  IconButton,
} from "@mui/material";

import {
  Email,
  Lock,
  Person,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";

import { Formik } from "formik";
import type { FormikHelpers } from "formik";
import * as Yup from "yup";

import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useState } from "react";

import { authApi } from "../../api/authApi";
import { Captcha } from "./Captcha";

interface RegisterValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  captchaToken: string;
}

const validationSchema = Yup.object({
  name: Yup.string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be less than 50 characters")
    .required("Name is required"),
  email: Yup.string()
    .email("Enter a valid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .matches(/[a-z]/, "Password must contain at least one lowercase letter")
    .matches(/[A-Z]/, "Password must contain at least one uppercase letter")
    .matches(/[0-9]/, "Password must contain at least one number")
    .matches(
      /[@$!%*?&#]/,
      "Password must contain at least one special character (@, $, !, %, *, ?, &, or #)",
    )
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Please confirm your password"),
    captchaToken: Yup.string().required("Please complete the CAPTCHA verification"),
});

export default function RegisterForm() {
  const navigate = useNavigate();
  const theme = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <Formik<RegisterValues>
      initialValues={{
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        captchaToken: "",
      }}
      validationSchema={validationSchema}
      validateOnChange={true}
      validateOnBlur={true}
      onSubmit={async (
        values: RegisterValues,
        { setSubmitting, setFieldValue }: FormikHelpers<RegisterValues>,
      ) => {
        try {
          await authApi.register({
            name: values.name,
            email: values.email,
            password: values.password,
            role: "author",
            captcha_token: values.captchaToken,
          });

          toast.success("Verification code sent to your email");
          navigate(
            `/auth/verify-otp?email=${encodeURIComponent(values.email)}`,
          );
        } catch (error: unknown) {
          console.error(error);
          setFieldValue("captchaToken", "");

          const err = error as {
            response?: {
              data?: { detail?: string; error?: { message?: string } };
            };
          };
          toast.error(
            err?.response?.data?.detail ||
              err?.response?.data?.error?.message ||
              "Registration failed. Please try again.",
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
        setFieldValue,
      }) => (
        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Box sx={{ textAlign: "center", mb: 4 }}>
                <Typography
                  sx={{
                    fontSize: { xs: "2rem", md: "2.5rem" },
                    fontWeight: 800,
                    background: theme.customGradients.primary,
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    mb: 1,
                  }}
                >
                  Create Account
                </Typography>
                <Typography
                  sx={{ color: theme.palette.text.secondary, fontSize: "1rem" }}
                >
                  Join our community of content creators
                </Typography>
              </Box>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
            >
              <TextField
                label="Full Name"
                name="name"
                type="text"
                fullWidth
                value={values.name}
                onChange={handleChange}
                error={Boolean(errors.name)}
                helperText={errors.name}
                placeholder="John Doe"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    transition: "all 0.3s ease",
                    "&:hover": {
                      boxShadow: `0 4px 12px ${alpha("#2563eb", 0.15)}`,
                    },
                    "&.Mui-focused": {
                      boxShadow: `0 4px 12px ${alpha("#2563eb", 0.2)}`,
                    },
                  },
                }}
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <TextField
                label="Email Address"
                name="email"
                type="email"
                fullWidth
                value={values.email}
                onChange={handleChange}
                error={Boolean(errors.email)}
                helperText={errors.email}
                placeholder="name@company.com"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    transition: "all 0.3s ease",
                    "&:hover": {
                      boxShadow: `0 4px 12px ${alpha("#2563eb", 0.15)}`,
                    },
                    "&.Mui-focused": {
                      boxShadow: `0 4px 12px ${alpha("#2563eb", 0.2)}`,
                    },
                  },
                }}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              <TextField
                label="Password"
                name="password"
                type={showPassword ? "text" : "password"}
                fullWidth
                value={values.password}
                onChange={handleChange}
                error={Boolean(errors.password)}
                helperText={errors.password}
                placeholder="••••••••"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    transition: "all 0.3s ease",
                    "&:hover": {
                      boxShadow: `0 4px 12px ${alpha("#2563eb", 0.15)}`,
                    },
                    "&.Mui-focused": {
                      boxShadow: `0 4px 12px ${alpha("#2563eb", 0.2)}`,
                    },
                  },
                }}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35, duration: 0.5 }}
            >
              <TextField
                label="Confirm Password"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                fullWidth
                value={values.confirmPassword}
                onChange={handleChange}
                error={Boolean(errors.confirmPassword)}
                helperText={errors.confirmPassword}
                placeholder="••••••••"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        edge="end"
                        size="small"
                      >
                        {showConfirmPassword ? (
                          <VisibilityOff />
                        ) : (
                          <Visibility />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    transition: "all 0.3s ease",
                    "&:hover": {
                      boxShadow: `0 4px 12px ${alpha("#2563eb", 0.15)}`,
                    },
                    "&.Mui-focused": {
                      boxShadow: `0 4px 12px ${alpha("#2563eb", 0.2)}`,
                    },
                  },
                }}
              />
            </motion.div>
            <Captcha
              onVerify={(token) => setFieldValue("captchaToken", token)}
              onExpire={() => setFieldValue("captchaToken", "")}
            />
            {touched.captchaToken && errors.captchaToken && (
              <Typography
                variant="caption"
                color="error"
                sx={{ display: "block", textAlign: "center", mt: -0.5 }}
              >
                {errors.captchaToken}
              </Typography>
            )}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isSubmitting}
                fullWidth
                sx={{
                  py: 1.5,
                  fontSize: "1rem",
                  fontWeight: 700,
                  background: theme.customGradients.primary,
                  backgroundSize: "200% 200%",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: `0 8px 24px ${alpha("#2563eb", 0.4)}`,
                    backgroundPosition: "100% 100%",
                  },
                  "&:active": {
                    transform: "translateY(0)",
                  },
                }}
              >
                {isSubmitting ? "Creating account..." : "Create Account"}
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <Box sx={{ textAlign: "center", mt: 2 }}>
                <Typography
                  sx={{
                    color: theme.palette.text.secondary,
                    fontSize: "0.875rem",
                    display: "inline",
                  }}
                >
                  Already have an account?{" "}
                </Typography>
                <Button
                  onClick={() => navigate("/auth/login")}
                  sx={{
                    textTransform: "none",
                    fontWeight: 600,
                    fontSize: "0.875rem",
                    p: 0,
                    minWidth: "auto",
                    "&:hover": {
                      background: "transparent",
                    },
                  }}
                >
                  Sign in
                </Button>
              </Box>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <Box sx={{ textAlign: "center", mt: 1 }}>
                <Typography
                  sx={{
                    color: theme.palette.text.secondary,
                    fontSize: "0.75rem",
                    maxWidth: 400,
                    mx: "auto",
                  }}
                >
                  By creating an account, you agree to our Terms of Service and
                  Privacy Policy
                </Typography>
              </Box>
            </motion.div>
          </Stack>
        </Box>
      )}
    </Formik>
  );
}
