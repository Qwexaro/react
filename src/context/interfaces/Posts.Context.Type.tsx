import type React from "react";
import type { CreatePostPayload, Post } from "./Post.js";

export interface PostsContextType {

    posts: Post[];

    setPosts: React.Dispatch<React.SetStateAction<Post[]>>;

    addPost: (payload: CreatePostPayload) => void;

    updatePost: (id: number, data: Pick<Post, "title" | "text">) => void;

    deletePost: (id: number) => void;

    toggleLike: (postId: number, userId: string) => void;

    toggleRepost: (postId: number, userId: string) => void;

    toggleBookmark: (postId: number, userId: string) => void;

    migrateUserIdentity: (oldUserId: string, newUserId: string, newUserName: string) => void;

}
