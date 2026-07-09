import {
  Box,
  Stack,
  Typography,
  Button,
  Alert,
  alpha,
  useTheme,
} from "@mui/material";
import { CloudUpload, PhotoLibrary, Image as ImageIcon } from "@mui/icons-material";
import { useState } from "react";
import MediaUploader from "../media/MediaUploader";
import MediaLibraryDialog from "../media/MediaLibraryDialog";

interface Props {
  url: string;
  mediaId?: string;
  postId: string | null;
  onChange: (media: { media_id: string; url: string }) => void;
}

export default function ImageBlock({ url, mediaId, postId, onChange }: Props) {
  const theme = useTheme();
  const [openLibrary, setOpenLibrary] = useState(false);

  return (
    <Stack spacing={2}>
      {!postId && (
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          Save your draft first to enable media uploads.
        </Alert>
      )}

      {!url ? (
        <Box
          sx={{
            py: 4,
            px: 3,
            textAlign: "center",
            borderRadius: 2.5,
            border: `2px dashed ${alpha(theme.palette.primary.main, 0.3)}`,
            bgcolor: alpha(theme.palette.primary.main, 0.04),
          }}
        >
          <ImageIcon sx={{ fontSize: 40, color: "primary.main", opacity: 0.6, mb: 1 }} />
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Upload an image or pick one from your media library
          </Typography>
          <Stack direction="row" spacing={1.5} justifyContent="center" flexWrap="wrap">
            <MediaUploader
              postId={postId}
              mediaId={mediaId}
              accept="image/*"
              onUploaded={onChange}
              variant="contained"
              startIcon={<CloudUpload />}
            />
            <Button
              variant="outlined"
              startIcon={<PhotoLibrary />}
              onClick={() => setOpenLibrary(true)}
              disabled={!postId}
            >
              Library
            </Button>
          </Stack>
        </Box>
      ) : (
        <Stack spacing={1.5}>
          <Box
            component="img"
            src={url}
            alt=""
            sx={{
              width: "100%",
              maxHeight: 320,
              objectFit: "cover",
              borderRadius: 2.5,
              border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
            }}
          />
          <Stack direction="row" spacing={1}>
            <MediaUploader
              postId={postId}
              mediaId={mediaId}
              accept="image/*"
              onUploaded={onChange}
              variant="outlined"
              size="small"
            />
            <Button
              size="small"
              variant="outlined"
              startIcon={<PhotoLibrary />}
              onClick={() => setOpenLibrary(true)}
              disabled={!postId}
            >
              Replace from library
            </Button>
          </Stack>
        </Stack>
      )}

      <MediaLibraryDialog
        open={openLibrary}
        mediaType="image"
        onClose={() => setOpenLibrary(false)}
        onSelect={onChange}
      />
    </Stack>
  );
}
