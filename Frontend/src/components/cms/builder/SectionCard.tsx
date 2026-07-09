import {
  Paper,
  Stack,
  Typography,
  Button,
  Box,
  IconButton,
  Tooltip,
  alpha,
  useTheme,
} from "@mui/material";
import { Add, DeleteOutlined, ViewColumn } from "@mui/icons-material";
import { DndContext, closestCenter } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import toast from "react-hot-toast";
import ColumnContainer from "./ColumnContainer";
import SortableColumn from "../dnd/SortableColumn";
import SortableColumnDropZone from "../dnd/SortableColumnDropZone";
import BuilderEmptyHint from "./BuilderEmptyHint";
import type { ColumnData, Section, Template } from "../../../types/cms.types";

interface Props {
  section: Section;
  sectionIndex: number;
  template: Template;
  postId: string | null;
  onDelete: () => void;
  onChange: (section: Section) => void;
}

export default function SectionCard({
  section,
  sectionIndex,
  template,
  postId,
  onDelete,
  onChange,
}: Props) {
  const theme = useTheme();
  const maxColumns = template.schema.limits.max_columns_per_section;

  const addColumn = () => {
    if (section.data.columns.length >= maxColumns) {
      toast.error(`Maximum ${maxColumns} columns allowed`);
      return;
    }
    const newColumn: ColumnData = { id: crypto.randomUUID(), blocks: [] };
    onChange({
      ...section,
      data: { columns: [...section.data.columns, newColumn] },
    });
  };

  const updateColumn = (columnId: string, updatedColumn: ColumnData) => {
    onChange({
      ...section,
      data: {
        columns: section.data.columns.map((column) =>
          column.id === columnId ? updatedColumn : column,
        ),
      },
    });
  };

  const removeColumn = (columnId: string) => {
    onChange({
      ...section,
      data: {
        columns: section.data.columns.filter((column) => column.id !== columnId),
      },
    });
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeIsColumn = section.data.columns.some((column) => column.id === active.id);

    if (activeIsColumn) {
      const oldIndex = section.data.columns.findIndex((column) => column.id === active.id);
      const newIndex = section.data.columns.findIndex((column) => column.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return;
      onChange({
        ...section,
        data: { columns: arrayMove(section.data.columns, oldIndex, newIndex) },
      });
      return;
    }

    const maxBlocks = template.schema.limits.max_blocks_per_column;
    const columns = structuredClone(section.data.columns);
    let movedBlock: any = null;
    let sourceColumn = -1;
    let sourceIndex = -1;

    columns.forEach((column, columnIndex) => {
      const blockIndex = column.blocks.findIndex((block) => block.id === active.id);
      if (blockIndex !== -1) {
        movedBlock = column.blocks[blockIndex];
        sourceColumn = columnIndex;
        sourceIndex = blockIndex;
      }
    });

    if (!movedBlock || sourceColumn === -1) return;

    const targetColumn = columns.findIndex((column) => column.id === over.id);
    if (targetColumn !== -1) {
      if (sourceColumn !== targetColumn && columns[targetColumn].blocks.length >= maxBlocks) {
        toast.error(`Maximum ${maxBlocks} blocks allowed`);
        return;
      }
      columns[sourceColumn].blocks.splice(sourceIndex, 1);
      columns[targetColumn].blocks.push(movedBlock);
      onChange({ ...section, data: { columns } });
      return;
    }

    let destinationColumn = -1;
    let destinationIndex = -1;
    columns.forEach((column, columnIndex) => {
      const blockIndex = column.blocks.findIndex((block) => block.id === over.id);
      if (blockIndex !== -1) {
        destinationColumn = columnIndex;
        destinationIndex = blockIndex;
      }
    });

    if (destinationColumn === -1) return;
    if (
      sourceColumn !== destinationColumn &&
      columns[destinationColumn].blocks.length >= maxBlocks
    ) {
      toast.error(`Maximum ${maxBlocks} blocks allowed`);
      return;
    }

    columns[sourceColumn].blocks.splice(sourceIndex, 1);
    columns[destinationColumn].blocks.splice(destinationIndex, 0, movedBlock);
    onChange({ ...section, data: { columns } });
  };

  const blockIds = section.data.columns.flatMap((column) =>
    column.blocks.map((block) => block.id),
  );

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 2,
        border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
        bgcolor: "background.paper",
        width: "100%",
        minWidth: 0,
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          px: 2,
          py: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.35)}`,
        }}
      >
        <Typography variant="caption" color="text.secondary" fontWeight={600}>
          Section {sectionIndex}
        </Typography>
        <Tooltip title="Remove section">
          <IconButton size="small" color="error" onClick={onDelete}>
            <DeleteOutlined sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </Box>

      <Stack spacing={2} sx={{ p: 2 }}>
        {section.data.columns.length === 0 ? (
          <BuilderEmptyHint
            icon={<ViewColumn sx={{ fontSize: 28 }} />}
            title="No columns"
            description="Add a column to place content blocks."
          />
        ) : (
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext
              items={[...section.data.columns.map((column) => column.id), ...blockIds]}
              strategy={verticalListSortingStrategy}
            >
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: section.data.columns.length > 1 ? "repeat(2, 1fr)" : "1fr",
                    lg: `repeat(${Math.min(section.data.columns.length, 3)}, 1fr)`,
                  },
                  gap: 2,
                  width: "100%",
                  minWidth: 0,
                }}
              >
                {section.data.columns.map((column, colIndex) => (
                  <SortableColumn key={column.id} id={column.id}>
                    <SortableColumnDropZone id={column.id}>
                      <ColumnContainer
                        column={column}
                        template={template}
                        postId={postId}
                        onDelete={() => removeColumn(column.id)}
                        onChange={(updatedColumn) =>
                          updateColumn(column.id, updatedColumn)
                        }
                      />
                    </SortableColumnDropZone>
                  </SortableColumn>
                ))}
              </Box>
            </SortableContext>
          </DndContext>
        )}

        <Button
          variant="text"
          size="small"
          startIcon={<Add />}
          onClick={addColumn}
          disabled={section.data.columns.length >= maxColumns}
          sx={{ alignSelf: "flex-start", textTransform: "none", fontSize: "0.8125rem" }}
        >
          Add column
        </Button>
      </Stack>
    </Paper>
  );
}
