import {
  Button,
  Paper,
  Stack,
} from "@mui/material";

interface Props {
  canAddText: boolean;
  canAddImage: boolean;
  canAddVideo: boolean;

  onAddText: () => void;
  onAddImage: () => void;
  onAddVideo: () => void;
}

export default function BuilderToolbar({
  canAddText,
  canAddImage,
  canAddVideo,
  onAddText,
  onAddImage,
  onAddVideo,
}: Props) {
  return (
    <Paper
      sx={{
        p: 2,
      }}
    >
      <Stack
        direction="row"
        spacing={2}
      >
        <Button
          variant="contained"
          disabled={!canAddText}
          onClick={onAddText}
        >
          Add Text
        </Button>

        <Button
          variant="contained"
          disabled={!canAddImage}
          onClick={onAddImage}
        >
          Add Image
        </Button>

        <Button
          variant="contained"
          disabled={!canAddVideo}
          onClick={onAddVideo}
        >
          Add Video
        </Button>
      </Stack>
    </Paper>
  );
}