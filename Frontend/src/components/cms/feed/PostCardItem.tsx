import type { Post } from "../../../types/cms.types";
import ContentPostCard from "./ContentPostCard";

interface Props {
  post: Post;
}

export default function PostCardItem({ post }: Props) {
  return <ContentPostCard variant="feed" post={post} />;
}
