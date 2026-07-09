import {
  Box,
  Stack,
  Typography,
  Button,
  alpha,
  useTheme,
} from "@mui/material";
import { CloudUpload, PhotoLibrary, Videocam } from "@mui/icons-material";
import { useState } from "react";
import MediaUploader from "../media/MediaUploader";
import MediaLibraryDialog from "../media/MediaLibraryDialog";

interface Props {
  url: string;
  mediaId?: string;
  postId: string | null;
  onChange: (media: { media_id: string; url: string }) => void;
}

export default function VideoBlock({ url, mediaId, postId, onChange }: Props) {
  const theme = useTheme();
  const [openLibrary, setOpenLibrary] = useState(false);

  return (
    <Stack spacing={2}>
      {!url ? (
        <Box
          sx={{
            py: 4,
            px: 3,
            textAlign: "center",
            borderRadius: 2.5,
            border: `2px dashed ${alpha("#A78BFA", 0.35)}`,
            bgcolor: alpha("#A78BFA", 0.06),
          }}
        >
          <Videocam sx={{ fontSize: 40, color: "#A78BFA", opacity: 0.7, mb: 1 }} />
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Upload a video or choose from your media library
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: "block" }}>
            Max video size: 5 MB
          </Typography>
          <Stack direction="row" spacing={1.5} justifyContent="center" flexWrap="wrap">
            <MediaUploader
              postId={postId}
              mediaId={mediaId}
              accept="video/*"
              onUploaded={onChange}
              variant="contained"
              startIcon={<CloudUpload />}
            />
            <Button
              variant="outlined"
              onClick={() => setOpenLibrary(true)}
              startIcon={<PhotoLibrary />}
              disabled={!postId}
            >
              Library
            </Button>
          </Stack>
        </Box>
      ) : (
        <Stack spacing={1.5}>
          <Box
            component="video"
            controls
            sx={{
              width: "100%",
              borderRadius: 2.5,
              border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
              bgcolor: "#000",
            }}
          >
            <source src={url} />
          </Box>
          <Stack direction="row" spacing={1}>
            <MediaUploader
              postId={postId}
              mediaId={mediaId}
              accept="video/*"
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
        mediaType="video"
        onClose={() => setOpenLibrary(false)}
        onSelect={onChange}
      />
    </Stack>
  );
}
