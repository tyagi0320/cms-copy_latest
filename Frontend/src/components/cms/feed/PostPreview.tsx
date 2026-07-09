import type { Block, Section } from "../../../types/cms.types";

interface Props {
  sections: Section[];
}

export default function PostPreview({ sections }: Props) {
  const blocks: Block[] = [];

  sections.forEach((section) => {
    section.data.columns.forEach((column) => {
      blocks.push(...column.blocks);
    });
  });

  const firstImage = blocks.find((block) => block.type === "image");

  if (firstImage) {
    return (
      <img
        src={firstImage.data.url}
        alt=""
        style={{
          width: "100%",
          height: 160,
          objectFit: "cover",
          borderRadius: 12,
        }}
      />
    );
  }

  const firstVideo = blocks.find((block) => block.type === "video");

  if (firstVideo) {
    return (
      <video
        controls
        style={{
          width: "100%",
          height: 160,
          borderRadius: 12,
          objectFit: "cover",
        }}
      >
        <source src={firstVideo.data.url} />
      </video>
    );
  }

  const firstText = blocks.find((block) => block.type === "text");
  const raw = firstText?.data.text ?? "<p>No Preview</p>";

  // Strip HTML tags and truncate to ~140 chars for a clean snippet
  const text = raw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
  const snippet = text.trim().slice(0, 140) + (text.length > 140 ? "…" : "");

  return (
    <div
      style={{
        fontSize: "0.875rem",
        lineHeight: 1.5,
        color: "inherit",
        overflow: "hidden",
        display: "-webkit-box",
        WebkitLineClamp: 3,
        WebkitBoxOrient: "vertical",
      }}
    >
      {snippet || "No Preview"}
    </div>
  );
}
