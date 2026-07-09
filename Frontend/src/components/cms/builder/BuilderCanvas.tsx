import { Stack, Button, alpha, useTheme } from "@mui/material";
import { Add, ViewAgenda } from "@mui/icons-material";
import { DndContext, closestCenter } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { v4 as uuid } from "uuid";
import toast from "react-hot-toast";
import SectionCard from "./SectionCard";
import SortableSection from "../dnd/SortableSection";
import BuilderEmptyHint from "./BuilderEmptyHint";
import type { Section, Template } from "../../../types/cms.types";

interface Props {
  sections: Section[];
  template: Template;
  postId: string | null;
  onChange: (sections: Section[]) => void;
}

export default function BuilderCanvas({ sections, template, postId, onChange }: Props) {
  const theme = useTheme();
  const limits = template.schema.limits;

  const addSection = () => {
    if (sections.length >= limits.max_sections) {
      toast.error(`Maximum ${limits.max_sections} sections allowed`);
      return;
    }
    const newSection: Section = {
      id: uuid(),
      type: "section",
      data: { columns: [] },
    };
    onChange([...sections, newSection]);
  };

  const removeSection = (sectionId: string) => {
    onChange(sections.filter((section) => section.id !== sectionId));
  };

  const updateSection = (sectionId: string, updatedSection: Section) => {
    onChange(
      sections.map((section) =>
        section.id === sectionId ? updatedSection : section,
      ),
    );
  };

  const handleSectionDragEnd = (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sections.findIndex((section) => section.id === active.id);
    const newIndex = sections.findIndex((section) => section.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    onChange(arrayMove(sections, oldIndex, newIndex));
  };

  return (
    <Stack spacing={2.5}>
      {sections.length === 0 ? (
        <BuilderEmptyHint
          icon={<ViewAgenda sx={{ fontSize: 32 }} />}
          title="Add a section to start"
          description="Click the button below to add your first content section."
        />
      ) : (
        <DndContext collisionDetection={closestCenter} onDragEnd={handleSectionDragEnd}>
          <SortableContext
            items={sections.map((section) => section.id)}
            strategy={verticalListSortingStrategy}
          >
            <Stack spacing={2.5}>
              {sections.map((section, index) => (
                <SortableSection key={section.id} id={section.id}>
                  <SectionCard
                    section={section}
                    sectionIndex={index + 1}
                    template={template}
                    postId={postId}
                    onDelete={() => removeSection(section.id)}
                    onChange={(updatedSection) =>
                      updateSection(section.id, updatedSection)
                    }
                  />
                </SortableSection>
              ))}
            </Stack>
          </SortableContext>
        </DndContext>
      )}

      <Button
        variant="outlined"
        startIcon={<Add />}
        onClick={addSection}
        disabled={sections.length >= limits.max_sections}
        sx={{
          alignSelf: "flex-start",
          borderStyle: "dashed",
          px: 2.5,
          py: 1,
          borderRadius: 2,
          textTransform: "none",
          "&:hover": { borderStyle: "dashed", bgcolor: alpha(theme.palette.primary.main, 0.05) },
        }}
      >
        Add Section
      </Button>
    </Stack>
  );
}
