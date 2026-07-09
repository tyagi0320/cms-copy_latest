import { Box, IconButton } from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface Props {
  id: string;
  children: React.ReactNode;
}

export default function SortableBlock({ id, children }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Box
      ref={setNodeRef}
      style={style}
      sx={{
        position: "relative",
        borderRadius: 2,
        transition: "box-shadow 0.2s ease, border-color 0.2s ease",
        // Adds a modern lift effect to the parent container when dragging
        ...(isDragging && {
          zIndex: 20,
          boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
        }),
      }}
    >
      <IconButton
        size="small"
        disableRipple // Removes outdated circular ripple for a tighter click feel
        sx={{
          position: "absolute",
          top: 12,
          left: 12,
          zIndex: 10,
          p: 0.75,
          borderRadius: "8px", // Modern squircle shape instead of a circle
          border: "1px solid",
          borderColor: "divider",
          backgroundColor: "background.paper",
          backdropFilter: "blur(8px)", // Trendy subtle glassmorphism
          boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)",
          color: "text.secondary",
          
          // Cursor states
          cursor: isDragging ? "grabbing" : "grab",
          "&:active": { cursor: "grabbing" },

          // Smooth micro-interactions
          transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
          "&:hover": {
            color: "primary.main",
            borderColor: "primary.light",
            backgroundColor: "background.paper",
            transform: "scale(1.05)",
            boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
          },
        }}
        {...attributes}
        {...listeners}
      >
        <DragIndicatorIcon sx={{ fontSize: 18 }} />
      </IconButton>

      {children}
    </Box>
  );
}
