import {
  Dialog,
  DialogTitle,
  DialogContent,
  Grid,
  Card,
  CardActionArea,
  CardMedia,
  Button,
  Stack,
  Typography,
} from "@mui/material";

import {
  useEffect,
  useState,
} from "react";

import toast from "react-hot-toast";

import { mediaService } from "../../../services/mediaService";

import type {
  MediaItem,
} from "../../../types/media.types";

interface Props {
  open: boolean;
  mediaType: "image" | "video";
  onClose: () => void;
  onSelect: (
    media: {
      media_id: string;
      url: string;
    }
  ) => void;
}

export default function MediaLibraryDialog({
  open,
  mediaType,
  onClose,
  onSelect,
}: Props) {
  const [
    media,
    setMedia,
  ] = useState<MediaItem[]>([]);

  const [
    loading,
    setLoading,
  ] = useState(false);

  useEffect(() => {
    if (!open) {
      return;
    }

    const loadMedia =
      async () => {
        try {
          setLoading(true);

          const data =
            await mediaService.getMyMedia();

          const filtered =
            data.filter(
              (item: MediaItem) =>
                mediaType === "image"
                  ? item.file_type.startsWith(
                      "image/"
                    )
                  : item.file_type.startsWith(
                      "video/"
                    )
            );

          setMedia(
            filtered
          );
        } catch {
          toast.error(
            "Failed to load media"
          );
        } finally {
          setLoading(false);
        }
      };

    void loadMedia();
  }, [
    open,
    mediaType,
  ]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle>
        Media Library
      </DialogTitle>

      <DialogContent>
        {loading ? (
          <Typography>
            Loading...
          </Typography>
        ) : (
          <Grid
            container
            spacing={2}
          >
            {media.map(
              (
                item
              ) => (
                <Grid
                  size={{
                    xs:12,
                    sm:6,
                    md:4
                  }}
                  key={
                    item.id
                  }
                >
                  <Card>
                    <CardActionArea
                      onClick={() => {
                        onSelect(
                          {
                            media_id:
                              item.id,
                            url:
                              item.file_url,
                          }
                        );

                        onClose();
                      }}
                    >
                      {mediaType ===
                      "image" ? (
                        <CardMedia
                          component="img"
                          height="180"
                          image={
                            item.file_url
                          }
                        />
                      ) : (
                        <video
                          style={{
                            width:
                              "100%",
                            height:
                              180,
                            objectFit:
                              "cover",
                          }}
                        >
                          <source
                            src={
                              item.file_url
                            }
                          />
                        </video>
                      )}
                    </CardActionArea>
                  </Card>
                </Grid>
              )
            )}
          </Grid>
        )}

        <Stack
          mt={2}
          direction="row"
          justifyContent="flex-end"
        >
          <Button
            onClick={onClose}
          >
            Close
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}