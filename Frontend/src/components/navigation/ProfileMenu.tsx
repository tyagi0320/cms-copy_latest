import {
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  Typography,
  Box,
  alpha,
  useTheme,
} from "@mui/material";
import { Settings, Person, Logout } from "@mui/icons-material";
import { useState, type MouseEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import ConfirmDialog from "../common/ConfirmDialog";
import { getAvatarUrl } from "../../utils/avatar";

export default function ProfileMenu() {
  const navigate = useNavigate();
  const theme = useTheme();
  const { logout, user } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const open = Boolean(anchorEl);

  const handleOpen = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <>
      <IconButton
        onClick={handleOpen}
        size="small"
        aria-label="User menu"
        sx={{
          p: 0.25,
          border: `2px solid ${alpha(theme.palette.primary.main, 0.3)}`,
          transition: "all 0.25s ease",
          "&:hover": {
            borderColor: theme.palette.primary.main,
            boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.15)}`,
          },
        }}
      >
        <Avatar
          src={getAvatarUrl(user?.profile)}
          sx={{ width: 32, height: 32, fontSize: "0.875rem" }}
        >
          {user?.profile?.name?.charAt(0).toUpperCase() ?? "U"}
        </Avatar>
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{
          paper: {
            sx: { minWidth: 200, mt: 1 },
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            {user?.profile?.name ?? "User"}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {user?.email}
          </Typography>
        </Box>
        <Divider />

        <MenuItem
          onClick={() => {
            handleClose();
            navigate("/app/profile");
          }}
        >
          <Person sx={{ fontSize: 18, mr: 1.5, color: "text.secondary" }} />
          Profile
        </MenuItem>

        <MenuItem
          onClick={() => {
            handleClose();
            navigate("/app/settings");
          }}
        >
          <Settings sx={{ fontSize: 18, mr: 1.5, color: "text.secondary" }} />
          Settings
        </MenuItem>

        <Divider />

        <MenuItem
          onClick={() => {
            handleClose();
            setLogoutOpen(true);
          }}
          sx={{ color: "error.main" }}
        >
          <Logout sx={{ fontSize: 18, mr: 1.5 }} />
          Logout
        </MenuItem>
      </Menu>

      <ConfirmDialog
        open={logoutOpen}
        title="Logout"
        description="Are you sure you want to logout from your account?"
        confirmText="Logout"
        cancelText="Cancel"
        onClose={() => setLogoutOpen(false)}
        onConfirm={async () => {
          setLogoutOpen(false);
          await logout();
          navigate("/", { replace: true });
        }}
      />
    </>
  );
}
