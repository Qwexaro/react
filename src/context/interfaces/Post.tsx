export interface Post {

    id: number;

    authorId: string;

    author: string;

    title: string;

    text: string;

    createdAt: number;

    likedBy: string[];

    repostedBy: string[];

    bookmarkedBy: string[];

}

export interface CreatePostPayload {

    authorId: string;

    author: string;

    title: string;

    text: string;

}
