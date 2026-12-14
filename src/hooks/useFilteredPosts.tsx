import { useMemo } from "react";
import type { Post } from "../context/interfaces/Post.js";

export type SortOption = "newest" | "oldest" | "popular" | "most_reposted";
export type FilterTab = "all" | "liked" | "reposted" | "bookmarked" | "mine";

interface UseFilteredPostsOptions {
    posts: Post[];
    currentUserId: string;
    searchQuery: string;
    sortBy: SortOption;
    activeTab: FilterTab;
}

export function useFilteredPosts({
    posts,
    currentUserId,
    searchQuery,
    sortBy,
    activeTab,
}: UseFilteredPostsOptions): Post[] {
    return useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        const filtered = posts.filter((post) => {
            if (activeTab === "liked" && !post.likedBy.includes(currentUserId)) return false;
            if (activeTab === "reposted" && !post.repostedBy.includes(currentUserId)) return false;
            if (activeTab === "bookmarked" && !post.bookmarkedBy.includes(currentUserId)) return false;
            if (activeTab === "mine" && post.authorId !== currentUserId) return false;

            if (!q) return true;

            return (
                post.title.toLowerCase().includes(q) ||
                post.text.toLowerCase().includes(q) ||
                post.author.toLowerCase().includes(q)
            );
        });

        return [...filtered].sort((a, b) => {
            switch (sortBy) {
                case "oldest":
                    return a.createdAt - b.createdAt;
                case "popular": {
                    const weightA = a.likedBy.length + a.repostedBy.length * 2;
                    const weightB = b.likedBy.length + b.repostedBy.length * 2;
                    return weightB - weightA || b.createdAt - a.createdAt;
                }
                case "most_reposted":
                    return b.repostedBy.length - a.repostedBy.length || b.createdAt - a.createdAt;
                case "newest":
                default:
                    return b.createdAt - a.createdAt;
            }
        });
    }, [posts, currentUserId, searchQuery, sortBy, activeTab]);
}
