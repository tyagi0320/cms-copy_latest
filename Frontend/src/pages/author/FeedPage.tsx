import {
  Box,
  Stack,
  Typography,
  CircularProgress,
  TextField,
  MenuItem,
  Skeleton,
  InputAdornment,
} from "@mui/material";
import {
  Search,
  Sort,
  Public,
} from "@mui/icons-material";
import PageHeader from "../../components/ui/PageHeader";
import PageIntro from "../../components/ui/PageIntro";
import FilterPanel from "../../components/ui/FilterPanel";
import EmptyState from "../../components/ui/EmptyState";
import { useEffect, useState, useCallback } from "react";
import toast from "react-hot-toast";
import PostCardItem from "../../components/cms/feed/PostCardItem";
import { cmsService } from "../../services/cmsService";
import type { Post } from "../../types/cms.types";

const PAGE_SIZE = 10;

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [sort, setSort] = useState("latest");
  const [search, setSearch] = useState("");

  const loadPosts = useCallback(
    async (skip: number, append = false, currentSort = sort) => {
      try {
        const data = await cmsService.getPublishedPosts(skip, PAGE_SIZE, currentSort);
        if (data.length < PAGE_SIZE) {
          setHasMore(false);
        }
        if (append) {
          setPosts((previous) => [...previous, ...data]);
        } else {
          setPosts(data);
        }
      } catch {
        toast.error("Failed to load feed");
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [sort],
  );

  useEffect(() => {
    setLoading(true);
    setHasMore(true);
    void loadPosts(0, false, sort);
  }, [sort, loadPosts]);

  useEffect(() => {
    const handleScroll = () => {
      if (loadingMore || !hasMore) return;
      const nearBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 300;
      if (nearBottom) {
        setLoadingMore(true);
        void loadPosts(posts.length, true, sort);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [posts.length, loadingMore, hasMore, loadPosts, sort]);

  const filteredPosts = posts.filter((post) =>
    post.title.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Box sx={{ maxWidth: 860, mx: "auto" }}>
      <PageHeader
        title="Global Feed"
        subtitle="Community published posts"
      />

      <PageIntro icon={<Public sx={{ fontSize: 22 }} />}>
      Explore what other authors have published. Search by title, sort by popularity, and engage with comments and likes.
      </PageIntro>

      <FilterPanel title="Search & Sort" icon={<Search sx={{ fontSize: 18, color: "primary.main" }} />}>
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ fontSize: 20, color: "text.disabled" }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{ flex: 1, minWidth: 200 }}
          />
          <TextField
            select
            size="small"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            sx={{ minWidth: 160 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Sort sx={{ fontSize: 18, color: "text.disabled" }} />
                  </InputAdornment>
                ),
              },
            }}
          >
            <MenuItem value="latest">Latest</MenuItem>
            <MenuItem value="likes">Most Liked</MenuItem>
            <MenuItem value="comments">Most Commented</MenuItem>
            <MenuItem value="popular">Popular</MenuItem>
          </TextField>
        </Box>
      </FilterPanel>

      {loading ? (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={240} sx={{ borderRadius: 3 }} />
          ))}
        </Box>
      ) : (
        <Stack spacing={2.5}>
          {filteredPosts.map((post) => (
            <PostCardItem key={post.id} post={post} />
          ))}

          {loadingMore && (
            <Box sx={{ py: 3, textAlign: "center" }}>
              <CircularProgress size={24} />
            </Box>
          )}

          {!hasMore && filteredPosts.length > 0 && (
            <Box sx={{ py: 3, textAlign: "center" }}>
              <Typography variant="body2" color="text.secondary">
                You've reached the end
              </Typography>
            </Box>
          )}

          {!hasMore && filteredPosts.length === 0 && (
            <EmptyState
              icon={Public}
              title="No posts found"
              description="There are no published posts matching your search. Try different keywords or check back later."
            />
          )}
        </Stack>
      )}
    </Box>
  );
}