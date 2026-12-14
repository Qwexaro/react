import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { PostsContextType } from "./interfaces/Posts.Context.Type.js";
import type { CreatePostPayload, Post } from "./interfaces/Post.js";

const PostsContext = createContext<PostsContextType | undefined>(undefined);

const DEFAULT_POSTS: Post[] = [
    {
        id: 1,
        authorId: "user_viktor",
        author: "Viktor",
        title: "Study react for frontend",
        text: "Разделяем бизнес-логику и UI-слой для предсказуемого рендеринга компонентов.",
        createdAt: Date.now() - 1000 * 60 * 180,
        likedBy: ["user_alex"],
        repostedBy: [],
        bookmarkedBy: [],
    },
    {
        id: 2,
        authorId: "user_viktor",
        author: "Viktor",
        title: "TypeScript в React-приложениях",
        text: "Строгие контракты данных защищают от ошибок при работе с localStorage и API.",
        createdAt: Date.now() - 1000 * 60 * 60,
        likedBy: ["user_alex", "user_maria"],
        repostedBy: ["user_alex"],
        bookmarkedBy: [],
    },
];

function normalizePosts(raw: unknown): Post[] {
    if (!Array.isArray(raw)) return DEFAULT_POSTS;

    return raw.map((item, idx) => {
        const p = item as Partial<Post>;
        const author = typeof p.author === "string" && p.author.trim() ? p.author : "Viktor";
        return {
            id: typeof p.id === "number" ? p.id : Date.now() + idx,
            authorId: typeof p.authorId === "string" ? p.authorId : `user_${author.trim().toLowerCase()}`,
            author,
            title: typeof p.title === "string" ? p.title : "Без заголовка",
            text: typeof p.text === "string" ? p.text : "",
            createdAt: typeof p.createdAt === "number" ? p.createdAt : Date.now() - idx * 60_000,
            likedBy: Array.isArray(p.likedBy) ? p.likedBy : [],
            repostedBy: Array.isArray(p.repostedBy) ? p.repostedBy : [],
            bookmarkedBy: Array.isArray(p.bookmarkedBy) ? p.bookmarkedBy : [],
        };
    });
}

function toggleUser(list: string[], userId: string): string[] {
    return list.includes(userId) ? list.filter((id) => id !== userId) : [...list, userId];
}

function replaceUserId(list: string[], oldId: string, newId: string): string[] {
    if (!list.includes(oldId)) return list;
    const withoutOld = list.filter((id) => id !== oldId);
    return withoutOld.includes(newId) ? withoutOld : [...withoutOld, newId];
}

export function PostsProvider({ children }: { children: ReactNode }) {
    const [posts, setPosts] = useState<Post[]>(() => {
        if (typeof window !== "undefined") {
            try {
                const savedPosts = localStorage.getItem("posts");
                if (savedPosts) return normalizePosts(JSON.parse(savedPosts));
            } catch {
                return DEFAULT_POSTS;
            }
        }
        return DEFAULT_POSTS;
    });

    useEffect(() => {
        localStorage.setItem("posts", JSON.stringify(posts));
    }, [posts]);

    const addPost = ({ authorId, author, title, text }: CreatePostPayload) => {
        const newPost: Post = {
            id: Date.now(),
            authorId,
            author,
            title: title.trim(),
            text: text.trim(),
            createdAt: Date.now(),
            likedBy: [],
            repostedBy: [],
            bookmarkedBy: [],
        };
        setPosts((prev) => [newPost, ...prev]);
    };

    const updatePost = (id: number, data: Pick<Post, "title" | "text">) => {
        setPosts((prev) =>
            prev.map((post) =>
                post.id === id
                    ? { ...post, title: data.title.trim(), text: data.text.trim() }
                    : post
            )
        );
    };

    const deletePost = (id: number) => {
        setPosts((prevPosts) => prevPosts.filter((post) => post.id !== id));
    };

    const toggleLike = (postId: number, userId: string) => {
        setPosts((prev) =>
            prev.map((post) =>
                post.id === postId
                    ? { ...post, likedBy: toggleUser(post.likedBy, userId) }
                    : post
            )
        );
    };

    const toggleRepost = (postId: number, userId: string) => {
        setPosts((prev) =>
            prev.map((post) =>
                post.id === postId
                    ? { ...post, repostedBy: toggleUser(post.repostedBy, userId) }
                    : post
            )
        );
    };

    const toggleBookmark = (postId: number, userId: string) => {
        setPosts((prev) =>
            prev.map((post) =>
                post.id === postId
                    ? { ...post, bookmarkedBy: toggleUser(post.bookmarkedBy, userId) }
                    : post
            )
        );
    };

    const migrateUserIdentity = (oldUserId: string, newUserId: string, newUserName: string) => {
        setPosts((prev) =>
            prev.map((post) => {
                const isOwnPost = post.authorId === oldUserId;
                return {
                    ...post,
                    authorId: isOwnPost ? newUserId : post.authorId,
                    author: isOwnPost ? newUserName : post.author,
                    likedBy: replaceUserId(post.likedBy, oldUserId, newUserId),
                    repostedBy: replaceUserId(post.repostedBy, oldUserId, newUserId),
                    bookmarkedBy: replaceUserId(post.bookmarkedBy, oldUserId, newUserId),
                };
            })
        );
    };

    const contextValue: PostsContextType = {
        posts,
        setPosts,
        addPost,
        updatePost,
        deletePost,
        toggleLike,
        toggleRepost,
        toggleBookmark,
        migrateUserIdentity,
    };

    return (
        <PostsContext.Provider value={contextValue}>
            {children}
        </PostsContext.Provider>
    );
}

export function usePosts(): PostsContextType {
    const context = useContext(PostsContext);
    if (!context) throw new Error("usePosts must be used within a PostsProvider");
    return context;
}
