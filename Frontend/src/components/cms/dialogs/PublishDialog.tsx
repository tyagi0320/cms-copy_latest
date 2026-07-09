import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";

import {
  useState,
} from "react";

interface Props {
  open: boolean;
  onClose: () => void;

  onPublish: (
    tags: string[]
  ) => Promise<void>;
}

export default function PublishDialog({
  open,
  onClose,
  onPublish,
}: Props) {
  const [tags, setTags] =
    useState("");

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>
        Publish Post
      </DialogTitle>

      <DialogContent>
        <TextField
          fullWidth
          label="Tags"
          helperText="comma separated"
          value={tags}
          onChange={(e) =>
            setTags(
              e.target.value
            )
          }
        />
      </DialogContent>

      <DialogActions>
        <Button
          onClick={onClose}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          onClick={() =>
            void onPublish(
              tags
                .split(",")
                .map((x) =>
                  x.trim()
                )
                .filter(Boolean)
            )
          }
        >
          Publish
        </Button>
      </DialogActions>
    </Dialog>
  );
}