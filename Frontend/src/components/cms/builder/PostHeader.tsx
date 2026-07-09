import {
  Stack,
  TextField,
  Button,
} from "@mui/material";

interface Props {
  title: string;
  onTitleChange: (
    value: string
  ) => void;

  onSaveDraft: () => void;

  onPublish: () => void;
}

export default function PostHeader({
  title,
  onTitleChange,
  onSaveDraft,
  onPublish,
}: Props) {
  return (
    <Stack
      spacing={2}
      mb={4}
    >
      <TextField
        fullWidth
        label="Post Title"
        value={title}
        onChange={(e) =>
          onTitleChange(
            e.target.value
          )
        }
      />

      <Stack
        direction="row"
        spacing={2}
      >
        <Button
          variant="outlined"
          onClick={
            onSaveDraft
          }
        >
          Save Draft
        </Button>

        <Button
          variant="contained"
          onClick={onPublish}
        >
          Publish
        </Button>
      </Stack>
    </Stack>
  );
}