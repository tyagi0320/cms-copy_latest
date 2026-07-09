import {
  Chip,
  TextField,
} from "@mui/material";

import {
  useState,
} from "react";

interface Props {
  value: string[];
  onChange: (
    tags: string[]
  ) => void;
}

export default function TagSelector({
  value,
  onChange,
}: Props) {
  const [
    input,
    setInput,
  ] = useState("");

  const addTag = () => {
    const tag =
      input.trim();

    if (!tag) {
      return;
    }

    onChange([
      ...value,
      tag,
    ]);

    setInput("");
  };

  return (
    <>
      <TextField
        label="Tag"
        value={input}
        onChange={(e) =>
          setInput(
            e.target.value
          )
        }
        onKeyDown={(e) => {
          if (
            e.key ===
            "Enter"
          ) {
            e.preventDefault();

            addTag();
          }
        }}
      />

      {value.map(
        (tag) => (
          <Chip
            key={tag}
            label={tag}
            onDelete={() =>
              onChange(
                value.filter(
                  (t) =>
                    t !==
                    tag
                )
              )
            }
          />
        )
      )}
    </>
  );
}