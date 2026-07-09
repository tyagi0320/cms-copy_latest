import {
  Paper,
  Stack,
  Button,
  Box,
  IconButton,
  Tooltip,
  alpha,
  useTheme,
} from "@mui/material";
import {
  DeleteOutlined,
  TextFields,
  Image,
  Videocam,
  Add,
} from "@mui/icons-material";
import toast from "react-hot-toast";
import TextBlock from "../blocks/TextBlock";
import ImageBlock from "../blocks/ImageBlock";
import VideoBlock from "../blocks/VideoBlock";
import SortableBlock from "../dnd/SortableBlock";
import BuilderEmptyHint from "./BuilderEmptyHint";
import { mediaService } from "../../../services/mediaService";
import type { Block, ColumnData, Template } from "../../../types/cms.types";

interface Props {
  column: ColumnData;
  template: Template;
  postId: string | null;
  onDelete: () => void;
  onChange: (column: ColumnData) => void;
}

export default function ColumnContainer({
  column,
  template,
  postId,
  onDelete,
  onChange,
}: Props) {
  const theme = useTheme();
  const maxBlocks = template.schema.limits.max_blocks_per_column;

  const addBlock = (type: "text" | "image" | "video") => {
    if (column.blocks.length >= maxBlocks) {
      toast.error(`Maximum ${maxBlocks} blocks allowed`);
      return;
    }
    onChange({
      ...column,
      blocks: [...column.blocks, { id: crypto.randomUUID(), type, data: {} }],
    });
  };

  const updateBlock = (blockId: string, data: Record<string, any>) => {
    onChange({
      ...column,
      blocks: column.blocks.map((block) =>
        block.id === blockId ? { ...block, data } : block,
      ),
    });
  };

  const deleteBlock = async (block: Block) => {
    try {
      if (block.data?.media_id) {
        await mediaService.deleteMedia(block.data.media_id);
      }
    } catch {
      console.error("Media cleanup failed");
    }
    onChange({
      ...column,
      blocks: column.blocks.filter((current) => current.id !== block.id),
    });
  };

  const renderBlock = (block: Block) => {
    switch (block.type) {
      case "text":
        return (
          <TextBlock
            value={block.data.text ?? ""}
            onChange={(value) => updateBlock(block.id, { text: value })}
          />
        );
      case "image":
        return (
          <ImageBlock
            url={block.data.url ?? ""}
            mediaId={block.data.media_id}
            postId={postId}
            onChange={(media) =>
              updateBlock(block.id, { media_id: media.media_id, url: media.url })
            }
          />
        );
      case "video":
        return (
          <VideoBlock
            url={block.data.url ?? ""}
            mediaId={block.data.media_id}
            postId={postId}
            onChange={(media) =>
              updateBlock(block.id, { media_id: media.media_id, url: media.url })
            }
          />
        );
      default:
        return null;
    }
  };

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 2,
        border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
        bgcolor: alpha(theme.palette.background.default, 0.3),
        width: "100%",
        minWidth: 0,
        overflow: "hidden",
      }}
    >
      <Box
        sx={{
          px: 1.5,
          py: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.35)}`,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}>
          {template.schema.allowed_blocks.includes("text") && (
            <Button
              size="small"
              variant="outlined"
              onClick={() => addBlock("text")}
              disabled={column.blocks.length >= maxBlocks}
              startIcon={<TextFields sx={{ fontSize: 16 }} />}
              sx={{ textTransform: "none", fontSize: "0.75rem", borderRadius: 1.5, py: 0.35 }}
            >
              Text
            </Button>
          )}
          {template.schema.allowed_blocks.includes("image") && (
            <Button
              size="small"
              variant="outlined"
              onClick={() => addBlock("image")}
              disabled={column.blocks.length >= maxBlocks}
              startIcon={<Image sx={{ fontSize: 16 }} />}
              sx={{ textTransform: "none", fontSize: "0.75rem", borderRadius: 1.5, py: 0.35 }}
            >
              Image
            </Button>
          )}
          {template.schema.allowed_blocks.includes("video") && (
            <Button
              size="small"
              variant="outlined"
              onClick={() => addBlock("video")}
              disabled={column.blocks.length >= maxBlocks}
              startIcon={<Videocam sx={{ fontSize: 16 }} />}
              sx={{ textTransform: "none", fontSize: "0.75rem", borderRadius: 1.5, py: 0.35 }}
            >
              Video
            </Button>
          )}
        </Box>
        <Tooltip title="Remove column">
          <IconButton size="small" color="error" onClick={onDelete}>
            <DeleteOutlined sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </Box>

      <Stack spacing={1.5} sx={{ p: 1.5 }}>
        {column.blocks.length === 0 ? (
          <BuilderEmptyHint
            icon={<Add sx={{ fontSize: 24 }} />}
            title="Empty column"
            description="Use Text, Image, or Video above to add content."
          />
        ) : (
          column.blocks.map((block) => (
            <SortableBlock key={block.id} id={block.id}>
              <Box
                sx={{
                  position: "relative",
                  pt: 5,
                  pr: 5,
                  pb: 1.5,
                  pl: 1.5,
                  borderRadius: 1.5,
                  border: `1px solid ${alpha(theme.palette.divider, 0.45)}`,
                  bgcolor: "background.paper",
                }}
              >
                <Tooltip title="Remove block">
                  <IconButton
                    size="small"
                    color="error"
                    onClick={() => deleteBlock(block)}
                    sx={{ position: "absolute", top: 8, right: 8, zIndex: 11 }}
                  >
                    <DeleteOutlined sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
                <Box sx={{ minWidth: 0, overflow: "hidden" }}>{renderBlock(block)}</Box>
              </Box>
            </SortableBlock>
          ))
        )}
      </Stack>
    </Paper>
  );
}
