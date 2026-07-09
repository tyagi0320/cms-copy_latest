import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Divider,
  Grid,
  Stack,
  TextField,
  Typography,
  useTheme,
  alpha,
} from "@mui/material";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

import PageHeader from "../../components/ui/PageHeader";
import { useAuth } from "../../context/AuthContext";
import { profileApi } from "../../api/profileApi";
import { AVATARS } from "../../types/avatar.types";
import { getAvatarUrl } from "../../utils/avatar";

export default function SettingsPage() {
  const { user } = useAuth();
  const theme = useTheme();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.profile?.name ?? "");
  const [selectedAvatar, setSelectedAvatar] = useState(user?.profile?.avatar_id ?? "");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);

    if (selectedFile) {
      const formData = new FormData();
      formData.append("file", selectedFile);
      await profileApi.uploadAvatar(formData);
    } else if (selectedAvatar) {
      await profileApi.updateAvatar({ avatar_id: selectedAvatar });
    }

    window.location.reload();
    setLoading(false);
  };
   
  const previewAvatar = filePreview 
    ? filePreview 
    : selectedAvatar 
      ? getAvatarUrl({ avatar_id: selectedAvatar })
      : getAvatarUrl(user?.profile);

  return (
    <Box>
      <PageHeader
        title="Settings"
        subtitle="Profile & preferences"
        description="Update your avatar, change your password via email OTP."
      />

      <Grid container spacing={3}>

        {/* LEFT SIDE */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={cardStyle(theme)}>
            <Stack spacing={3}>

              {/* PROFILE */}
              <Stack spacing={2} alignItems="center">
                <Avatar
                  src={previewAvatar}
                  sx={{ width: 90, height: 90 }}
                >
                  {user?.profile?.name?.[0]}
                </Avatar>

                <TextField
                  fullWidth
                  label="Full Name"
                  value={name}
                  disabled
                  onChange={(e) => setName(e.target.value)}
                />
              </Stack>

              <Divider />

              {/* PREDEFINED AVATAR SELECTION */}
              <Box 
                sx={{ 
                  p: 2, 
                  borderRadius: 2, 
                  bgcolor: selectedAvatar ? alpha(theme.palette.primary.main, 0.04) : 'transparent',
                  border: selectedAvatar ? `1px solid ${alpha(theme.palette.primary.main, 0.15)}` : '1px solid transparent',
                  transition: '0.2s'
                }}
              >
                <Typography fontWeight={600} mb={1.5} color="text.primary">
                  Choose an Avatar
                </Typography>

                <Grid container spacing={2}>
                  {AVATARS.map((avatar) => (
                    <Grid key={avatar.id}>
                      <Avatar
                        src={avatar.src}
                        sx={{
                          width: 56,
                          height: 56,
                          cursor: "pointer",
                          transition: "0.2s",
                          border:
                            selectedAvatar === avatar.id
                              ? "3px solid"
                              : "2px solid transparent",
                          borderColor: "primary.main",
                          "&:hover": {
                            transform: "scale(1.1)",
                          },
                        }}
                        onClick={() => {
                          setSelectedAvatar(avatar.id);
                          setSelectedFile(null);
                          setFilePreview(null);
                        }}
                      />
                    </Grid>
                  ))}
                </Grid>
              </Box>

              {/* SEPARATION DIVIDER */}
              <Divider sx={{ my: 1 }}>
                <Chip label="OR" size="small" sx={{ fontSize: '0.75rem', fontWeight: 'bold', px: 1 }} />
              </Divider>

              {/* CUSTOM IMAGE UPLOAD */}
              <Box 
                sx={{ 
                  p: 2, 
                  borderRadius: 2, 
                  bgcolor: selectedFile ? alpha(theme.palette.primary.main, 0.04) : 'transparent',
                  border: selectedFile ? `1px solid ${alpha(theme.palette.primary.main, 0.15)}` : '1px solid transparent',
                  transition: '0.2s'
                }}
              >
                <Typography fontWeight={600} mb={1.5} color="text.primary">
                  Upload From Device
                </Typography>

                <Stack direction="row" alignItems="center" spacing={2}>
                  <Button component="label" variant="outlined">
                    Select File
                    <input
                      hidden
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setSelectedFile(file);
                          setFilePreview(URL.createObjectURL(file));
                          setSelectedAvatar("");
                        }
                      }}
                    />
                  </Button>

                  {selectedFile && (
                    <Box>
                      <Typography variant="body2" fontWeight={500} color="text.primary" noWrap sx={{ maxWidth: 200 }}>
                        {selectedFile.name}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </Box>

              <Button 
                variant="contained" 
                onClick={handleSave} 
                disabled={loading || (!selectedAvatar && !selectedFile)}
                size="large"
                sx={{ mt: 1 }}
              >
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            </Stack>
          </Card>
        </Grid>

        {/* RIGHT SIDE */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Stack spacing={4}>

            {/* ACCOUNT */}
            <Card sx={cardStyle(theme)}>
              <Stack spacing={2}>
                <Typography fontWeight={700}>Account Info</Typography>

                <Box>
                  <Typography color="text.secondary">Email</Typography>
                  <Chip label={user?.email}/>
                </Box>

                <Box>
                  <Typography color="text.secondary">Role</Typography>
                  <Chip label={user?.role} />
                </Box>

                <Box>
                  <Typography color="text.secondary">Verification</Typography>
                  <Chip
                    label={user?.is_verified ? "Verified" : "Unverified"}
                    color={user?.is_verified ? "success" : "warning"}
                  />
                </Box>
              </Stack>
            </Card>     

            {/* SECURITY */}
            <Card sx={cardStyle(theme)}>
              <Stack spacing={2}>
                <Typography fontWeight={700}>Security</Typography>

                <Button
                  variant="outlined"
                  onClick={() => navigate("/auth/forgot-password")}
                >
                  Change Password
                </Button>

                <Typography variant="body2" color="text.secondary">
                  Update password via OTP
                </Typography>
              </Stack>
            </Card>

          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}

const cardStyle = (theme: any) => ({
  p: 3,
  borderRadius: 4,
  backdropFilter: "blur(20px)",
  background: alpha(theme.palette.background.paper, 0.9),
  border: `1px solid ${alpha("#2563eb", 0.1)}`,
  boxShadow: `0 10px 30px ${alpha("#2563eb", 0.08)}`,
});
