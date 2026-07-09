import {
  Box,
  Typography,
  TextField,
  Autocomplete,
  Chip,
  Skeleton,
  alpha,
  useTheme,
  InputAdornment,
} from "@mui/material";
import {
  Search,
  Category as CategoryIcon,
  LocalOffer as TagIcon,
  Explore,
} from "@mui/icons-material";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { cmsService } from "../../services/cmsService";
import PostCardItem from "../../components/cms/feed/PostCardItem";
import PageHeader from "../../components/ui/PageHeader";
import PageIntro from "../../components/ui/PageIntro";
import FilterPanel from "../../components/ui/FilterPanel";
import EmptyState from "../../components/ui/EmptyState";
import type { Category, Post, Tag } from "../../types/cms.types";

export default function CategoriesPage() {
  const theme = useTheme();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const data = await cmsService.getPublishedPosts();
        setPosts(data);
      } catch {
        toast.error("Failed to load posts");
      } finally {
        setLoading(false);
      }
    };
    void loadPosts();
  }, []);

  const allCategories = useMemo(() => {
    const map = new Map<string, Category>();
    posts.forEach((post) => {
      post.categories?.forEach((category) => {
        map.set(category.id, category);
      });
    });
    return Array.from(map.values());
  }, [posts]);

  const allTags = useMemo(() => {
    const map = new Map<string, Tag>();
    posts.forEach((post) => {
      post.tags?.forEach((tag) => {
        map.set(tag.id, tag);
      });
    });
    return Array.from(map.values());
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesSearch = post.title.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        selectedCategories.length === 0 ||
        selectedCategories.every((selectedCategory) =>
          post.categories?.some((category) => category.id === selectedCategory.id),
        );
      const matchesTag =
        selectedTags.length === 0 ||
        selectedTags.every((selectedTag) =>
          post.tags?.some((tag) => tag.id === selectedTag.id),
        );
      return matchesSearch && matchesCategory && matchesTag;
    });
  }, [posts, search, selectedCategories, selectedTags]);

  return (
    <Box>
      <PageHeader
        title="Discover Content"
        subtitle="Browse by category and tags"
      />

      <PageIntro icon={<Explore sx={{ fontSize: 20 }} />}>
      Filter the community feed to find posts that match your interests. 
      Combine categories and tags to narrow results.
      </PageIntro>

      <FilterPanel
        title="Browse & Filter"
        icon={<Search sx={{ fontSize: 18, color: "primary.main" }} />}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ fontSize: 20, color: "text.secondary" }} />
                </InputAdornment>
              ),
            }}
          />

          <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
            <Autocomplete
              multiple
              size="small"
              options={allCategories}
              getOptionLabel={(option) => option.name}
              value={selectedCategories}
              onChange={(_, value) => setSelectedCategories(value)}
              sx={{ flex: 1, minWidth: 200 }}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    {...getTagProps({ index })}
                    key={option.id}
                    label={option.name}
                    size="small"
                    sx={{
                      height: 24,
                      fontWeight: 500,
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      color: theme.palette.primary.main,
                      border: "1px solid",
                      borderColor: alpha(theme.palette.primary.main, 0.3),
                    }}
                  />
                ))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Categories"
                  placeholder="Select categories"
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <>
                        <InputAdornment position="start">
                          <CategoryIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                        </InputAdornment>
                        {params.InputProps?.startAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />

            <Autocomplete
              multiple
              size="small"
              options={allTags}
              getOptionLabel={(option) => option.name}
              value={selectedTags}
              onChange={(_, value) => setSelectedTags(value)}
              sx={{ flex: 1, minWidth: 200 }}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    {...getTagProps({ index })}
                    key={option.id}
                    label={option.name}
                    size="small"
                    sx={{
                      height: 24,
                      fontWeight: 500,
                      bgcolor: alpha(theme.palette.secondary.main, 0.1),
                      color: theme.palette.secondary.main,
                      border: "1px solid",
                      borderColor: alpha(theme.palette.secondary.main, 0.3),
                    }}
                  />
                ))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Tags"
                  placeholder="Select tags"
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <>
                        <InputAdornment position="start">
                          <TagIcon sx={{ fontSize: 18, color: "text.secondary" }} />
                        </InputAdornment>
                        {params.InputProps?.startAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
          </Box>
        </Box>
      </FilterPanel>

      {loading ? (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(3, 1fr)" }, gridAutoRows: "1fr", gap: 2.5 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} variant="rounded" height={300} sx={{ borderRadius: 3 }} />
          ))}
        </Box>
      ) : filteredPosts.length === 0 ? (
        <EmptyState
          icon={Explore}
          title="No posts found"
          description="Try adjusting your search or filters to find content that matches your interests."
        />
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)",
            },
            gridAutoRows: "1fr",
            gap: 2.5,
          }}
        >
          {filteredPosts.map((post) => (
            <Box key={post.id} sx={{ minWidth: 0 }}>
              <PostCardItem post={post} />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}