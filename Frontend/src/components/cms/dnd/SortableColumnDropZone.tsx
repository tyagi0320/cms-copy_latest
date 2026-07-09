import { Box } from "@mui/material";

import { useDroppable } from "@dnd-kit/core";

interface Props {
  id: string;
  children: React.ReactNode;
}

export default function SortableColumnDropZone({ id, children }: Props) {
  const { setNodeRef, isOver } = useDroppable({
    id,
  });

  return (
    <Box
      ref={setNodeRef}
      sx={{
        minHeight: 120,
        border: isOver ? "2px dashed #1976d2" : "2px dashed transparent",
        borderRadius: 2,
        transition: "all 0.2s ease",
      }}
    >
      {children}
    </Box>
  );
}
