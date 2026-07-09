import {
  Box,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  alpha,
  useTheme,
} from "@mui/material";
import {
  FormatBold,
  FormatItalic,
  FormatUnderlined,
  FormatListBulleted,
  FormatListNumbered,
  Title,
  Undo,
  Redo,
} from "@mui/icons-material";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

function ToolbarButton({
  active,
  onClick,
  title,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  return (
    <Tooltip title={title}>
      <IconButton
        size="small"
        onClick={onClick}
        sx={{
          borderRadius: 1.5,
          color: active ? "primary.main" : "text.secondary",
          bgcolor: active ? alpha(theme.palette.primary.main, 0.12) : "transparent",
          "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.08) },
        }}
      >
        {children}
      </IconButton>
    </Tooltip>
  );
}

export default function TextBlock({ value, onChange }: Props) {
  const theme = useTheme();

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: value,
    onUpdate({ editor }) {
      onChange(editor.getHTML());
    },
  });

  if (!editor) return null;

  return (
    <Box>
      <Stack
        direction="row"
        spacing={0.25}
        flexWrap="wrap"
        alignItems="center"
        sx={{
          mb: 1.5,
          p: 0.75,
          borderRadius: 2,
          bgcolor: alpha(theme.palette.background.default, 0.6),
          border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
        }}
      >
        <ToolbarButton
          title="Bold"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <FormatBold sx={{ fontSize: 18 }} />
        </ToolbarButton>
        <ToolbarButton
          title="Italic"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <FormatItalic sx={{ fontSize: 18 }} />
        </ToolbarButton>
        <ToolbarButton
          title="Underline"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <FormatUnderlined sx={{ fontSize: 18 }} />
        </ToolbarButton>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <ToolbarButton
          title="Bullet list"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <FormatListBulleted sx={{ fontSize: 18 }} />
        </ToolbarButton>
        <ToolbarButton
          title="Numbered list"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <FormatListNumbered sx={{ fontSize: 18 }} />
        </ToolbarButton>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <ToolbarButton
          title="Heading 1"
          active={editor.isActive("heading", { level: 1 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        >
          <Title sx={{ fontSize: 18 }} />
        </ToolbarButton>
        <ToolbarButton
          title="Heading 2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Title sx={{ fontSize: 16 }} />
        </ToolbarButton>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <ToolbarButton title="Undo" onClick={() => editor.chain().focus().undo().run()}>
          <Undo sx={{ fontSize: 18 }} />
        </ToolbarButton>
        <ToolbarButton title="Redo" onClick={() => editor.chain().focus().redo().run()}>
          <Redo sx={{ fontSize: 18 }} />
        </ToolbarButton>
      </Stack>

      <Box
        sx={{
          minHeight: 120,
          px: 1,
          "& .ProseMirror": {
            outline: "none",
            minHeight: 100,
            fontSize: "0.9375rem",
            lineHeight: 1.7,
            color: "text.primary",
            "& p": { my: 0.5 },
            "& h1, & h2": { fontWeight: 700, letterSpacing: "-0.02em", my: 1 },
            "& ul, & ol": { pl: 2.5 },
          },
          "& .ProseMirror p.is-editor-empty:first-of-type::before": {
            content: '"Start writing…"',
            color: "text.disabled",
            float: "left",
            pointerEvents: "none",
            height: 0,
          },
        }}
      >
        <EditorContent editor={editor} />
      </Box>
    </Box>
  );
}
