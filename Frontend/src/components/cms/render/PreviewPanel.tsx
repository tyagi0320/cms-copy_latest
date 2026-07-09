import {
  Paper,
  Typography,
  Stack,
} from "@mui/material";

import PostRenderer from "./PostRenderer";

import type {
  Section,
} from "../../../types/cms.types";

interface Props {
  title: string;
  sections: Section[];
}

export default function PreviewPanel({
  title,
  sections,
}: Props) {
  return (
    <Paper
      sx={{
        p: 4,
      }}
    >
      <Stack spacing={4}>
        <Typography
          variant="h3"
        >
          {title}
        </Typography>

        <PostRenderer
          sections={
            sections
          }
        />
      </Stack>
    </Paper>
  );
}