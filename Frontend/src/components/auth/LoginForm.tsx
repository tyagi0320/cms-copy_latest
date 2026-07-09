import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Divider,
  Stack,
  TextField,
  Typography,
  useTheme,
  InputAdornment,
  IconButton,
  FormControlLabel,
  Checkbox,
  CircularProgress,
} from "@mui/material";
import { Visibility, VisibilityOff, Email, Lock } from "@mui/icons-material";
import { Formik } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import GoogleLoginButton from "./GoogleLoginButton";
import { Captcha } from "./Captcha";

interface LoginFormProps {
  adminOnly?: boolean;
}

const validationSchema = Yup.object({
  email: Yup.string()
    .email("Enter a valid email address")
    .required("Email is required"),
  password: Yup.string().required("Password is required"),
  captchaToken: Yup.string().required("Please complete the captcha challenge"), 
});

export default function LoginForm({ adminOnly = false }: LoginFormProps) {
  const navigate = useNavigate();
  const theme = useTheme();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  return (
    <Formik
      initialValues={{ email: "", password: "", captchaToken: "" }}
      validationSchema={validationSchema}
      onSubmit={async (values, { setSubmitting, setFieldValue }) => {
        try {
          const currentUser = await login(values.email, values.password, values.captchaToken);
          const role = currentUser.role;

          if (adminOnly && role !== "admin") {
            toast.error("Admin access only");
            return;
          }

          const redirectPath =
            role === "admin" ? "/admin/dashboard" : "/app/workspace";
          navigate(redirectPath);
          toast.success("Welcome back!");
        } catch (error: any) {
          console.error("LOGIN ERROR", error);

          setFieldValue("captchaToken", "");

          const isTimeout =
            error?.code === "ECONNABORTED" ||
            error?.message?.includes("timeout");
          const isNetwork = error?.message === "Network Error";

          toast.error(
            isTimeout || isNetwork
              ? "Cannot reach the server. It may be starting up — wait a moment and try again, or check VITE_BASE_URL in .env"
              : error?.response?.data?.detail ||
                  error?.response?.data?.error?.message ||
                  "Login failed. Please try again.",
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
        setFieldValue
      }) => (
        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2.5}>
            <Box sx={{ mb: 1 }}>
              <Typography
                variant="h5"
                fontWeight={800}
                sx={{
                  letterSpacing: "-0.02em",
                  mb: 0.75,
                  background: theme.customGradients.primary,
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                {adminOnly ? "Admin Portal" : "Welcome back"}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {adminOnly
                  ? "Sign in with administrative credentials"
                  : "Enter your credentials to access your account"}
              </Typography>
            </Box>

            <TextField
              label="Email Address"
              name="email"
              type="email"
              fullWidth
              value={values.email}
              onChange={handleChange}
              error={touched.email && Boolean(errors.email)}
              helperText={touched.email ? errors.email : ""}
              placeholder="name@company.com"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email sx={{ fontSize: 20, color: "text.disabled" }} />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              fullWidth
              value={values.password}
              onChange={handleChange}
              error={touched.password && Boolean(errors.password)}
              helperText={touched.password ? errors.password : ""}
              placeholder="••••••••"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ fontSize: 20, color: "text.disabled" }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        size="small"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <VisibilityOff sx={{ fontSize: 20 }} />
                        ) : (
                          <Visibility sx={{ fontSize: 20 }} />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <AnimatePresence>
              {!adminOnly && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <FormControlLabel
                      control={
                        <Checkbox
                          size="small"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                        />
                      }
                      label={
                        <Typography variant="body2" color="text.secondary">
                          Remember me
                        </Typography>
                      }
                    />
                    <Button
                      onClick={() => navigate("/auth/forgot-password")}
                      size="small"
                      sx={{
                        textTransform: "none",
                        fontWeight: 500,
                        fontSize: "0.8125rem",
                        color: "primary.main",
                      }}
                    >
                      Forgot password?
                    </Button>
                  </Box>
                </motion.div>
              )}
            </AnimatePresence>
            <Box>
              <Captcha
                onVerify={(token) => setFieldValue("captchaToken", token)}
                onExpire={() => setFieldValue("captchaToken", "")}
              />
              {touched.captchaToken && errors.captchaToken && (
                <Typography variant="caption" color="error" sx={{ display: "block", textAlign: "center", mt: 0.5 }}>
                  {errors.captchaToken}
                </Typography>
              )}
            </Box>

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isSubmitting}
              fullWidth
              sx={{
                py: 1.5,
                mt: 0.5,
                fontSize: "0.9375rem",
                fontWeight: 700,
                borderRadius: 2.5,
              }}
            >
              {isSubmitting ? (
                <CircularProgress size={22} color="inherit" />
              ) : (
                "Sign In"
              )}
            </Button>

            {!adminOnly && (
              <>
                <Divider sx={{ my: 0.5 }}>
                  <Typography variant="caption" color="text.disabled" sx={{ px: 2 }}>
                    or continue with
                  </Typography>
                </Divider>

                <GoogleLoginButton />

                <Box sx={{ textAlign: "center", pt: 1 }}>
                  <Typography variant="body2" color="text.secondary" display="inline">
                    Don't have an account?{" "}
                  </Typography>
                  <Button
                    onClick={() => navigate("/auth/register")}
                    sx={{
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: "0.875rem",
                      p: 0,
                      minWidth: "auto",
                      color: "primary.main",
                      "&:hover": { background: "transparent", opacity: 0.8 },
                    }}
                  >
                    Create account
                  </Button>
                </Box>
              </>
            )}
          </Stack>
        </Box>
      )}
    </Formik>
  );
}
