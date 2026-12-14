import type { Post } from "../../context/interfaces/Post.js";

export type PostCardProps = {

  post: Post;

  currentUserId: string;

  authorAvatar?: string | undefined;

  onToggleLike: (id: number) => void;

  onToggleRepost: (id: number) => void;

  onToggleBookmark: (id: number) => void;

  onUpdate: (id: number, data: { title: string; text: string }) => void;

  onDelete: (id: number) => void;

};
