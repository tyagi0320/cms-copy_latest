import {
  Stack,
  Box,
} from "@mui/material";

import type {
  Section,
} from "../../../types/cms.types";

interface Props {
  sections: Section[];
}

export default function PostRenderer({
  sections,
}: Props) {
  return (
    <Stack spacing={4}>
      {sections.map(
        (section) => (
          <Box
            key={section.id}
          >
            <Stack
              direction="row"
              spacing={2}
            >
              {section.data.columns.map(
                (
                  column
                ) => (
                  <Box
                    key={
                      column.id
                    }
                    flex={1}
                  >
                    <Stack spacing={2}>
                      {column.blocks.map(
                        (
                          block
                        ) => {
                          switch (
                            block.type
                          ) {
                            case "text":
                              return (
                                <div
                                  key={
                                    block.id
                                  }
                                  dangerouslySetInnerHTML={{
                                    __html:
                                      block
                                        .data
                                        .text ??
                                      "",
                                  }}
                                />
                              );

                            case "image":
                              return (
                                <img
                                  key={
                                    block.id
                                  }
                                  src={
                                    block
                                      .data
                                      .url
                                  }
                                  alt=""
                                  style={{
                                    width:
                                      "100%",
                                    borderRadius:
                                      8,
                                  }}
                                />
                              );

                            case "video":
                              return (
                                <video
                                  key={
                                    block.id
                                  }
                                  controls
                                  style={{
                                    width:
                                      "100%",
                                  }}
                                >
                                  <source
                                    src={
                                      block
                                        .data
                                        .url
                                    }
                                  />
                                </video>
                              );

                            default:
                              return null;
                          }
                        }
                      )}
                    </Stack>
                  </Box>
                )
              )}
            </Stack>
          </Box>
        )
      )}
    </Stack>
  );
}