import {
  Avatar,
  Box,
  Card,
  Grid,
  Stack,
  Typography,
  Chip,
  alpha,
  useTheme,
} from "@mui/material";
import {
  Person,
  Email,
  CalendarToday,
  VerifiedUser,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import { getAvatarUrl } from "../../utils/avatar";
import PageHeader from "../../components/ui/PageHeader";
import PageIntro from "../../components/ui/PageIntro";

export default function ProfilePage() {
  const { user } = useAuth();
  const theme = useTheme();

  if (!user) return null;

  const detailItems = [
    {
      label: "Account Status",
      value: user.is_active ? "Active" : "Inactive",
      highlight: user.is_active,
      icon: VerifiedUser,
    },
    {
      label: "Verification",
      value: user.is_verified ? "Verified" : "Not Verified",
      highlight: user.is_verified,
      icon: VerifiedUser,
    },
    {
      label: "Joined Date",
      value: new Date(user.created_at).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      icon: CalendarToday,
    },
    {
      label: "User Role",
      value: user.role,
      icon: Person,
    },
  ];

  return (
    <Box>
      <PageHeader title="Profile" subtitle="Your account" />

      <PageIntro icon={<Person sx={{ fontSize: 22 }} />}>
        This is your public-facing profile within the CMS.View your account
        information, role, and membership status.
      </PageIntro>

      <Grid container spacing={4}>
        <Grid size={{ xs: 12, md: 4 }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Card
              sx={{
                p: 4,
                borderRadius: 4,
                textAlign: "center",
                border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                bgcolor: alpha(theme.palette.background.paper, 0.8),
              }}
            >
              <Stack spacing={3} alignItems="center" justifyContent="center">
                <Box
                  sx={{
                    width: 120,
                    height: 120,
                    borderRadius: "50%",
                    background: theme.customGradients.primary,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: `0 10px 30px ${alpha(theme.palette.primary.main, 0.35)}`,
                  }}
                >
                  <Avatar
                    src={getAvatarUrl(user.profile)}
                    sx={{ width: 100, height: 100 }}
                  >
                    {user.profile?.name?.[0]}
                  </Avatar>
                </Box>

                <Stack spacing={1} alignItems="center" width="100%">
                  <Typography
                    variant="h5"
                    sx={{ fontWeight: 800, letterSpacing: "-0.02em" }}
                  >
                    {user.profile?.name}
                  </Typography>

                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="center"
                    spacing={1.5}
                  >
                    <Email sx={{ fontSize: 16, color: "text.secondary" }} />
                    <Typography variant="body2" color="text.secondary">
                      {user.email}
                    </Typography>
                  </Stack>
                </Stack>

                <Chip
                  label={user.role}
                  sx={{
                    fontWeight: 700,
                    background: theme.customGradients.primary,
                    color: "#fff",
                    width: "100%",
                    maxWidth: 200,
                  }}
                />
              </Stack>
            </Card>
          </motion.div>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: 4,
                border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                bgcolor: alpha(theme.palette.background.paper, 0.8),
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 800,
                  mb: 3,
                  background: theme.customGradients.primary,
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Account Details
              </Typography>

              <Grid container spacing={3}>
                {detailItems.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <Grid key={item.label} size={{ xs: 12, sm: 6 }}>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 + i * 0.1 }}
                      >
                        <Box
                          sx={{
                            p: 3,
                            borderRadius: 3,
                            background: alpha(theme.palette.primary.main, 0.04),
                            border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
                            transition: "all 0.25s ease",
                            "&:hover": {
                              transform: "translateY(-4px)",
                              background: alpha(
                                theme.palette.primary.main,
                                0.08,
                              ),
                            },
                          }}
                        >
                          <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1.5}
                            mb={1.5}
                          >
                            <Icon
                              sx={{
                                fontSize: 18,
                                color: "primary.main",
                                opacity: 0.85,
                              }}
                            />
                            <Typography
                              variant="body2"
                              sx={{
                                textTransform: "uppercase",
                                letterSpacing: 0.8,
                                color: "text.secondary",
                                fontWeight: 600,
                              }}
                            >
                              {item.label}
                            </Typography>
                          </Stack>
                          <Typography
                            sx={{
                              fontSize: "1.05rem",
                              fontWeight: 700,
                              color: item.highlight
                                ? "success.main"
                                : "text.primary",
                              pl: 0.5,
                            }}
                          >
                            {item.value}
                          </Typography>
                        </Box>
                      </motion.div>
                    </Grid>
                  );
                })}
              </Grid>
            </Card>
          </motion.div>
        </Grid>
      </Grid>
    </Box>
  );
}
