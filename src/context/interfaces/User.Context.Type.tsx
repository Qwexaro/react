import type React from "react";

export interface UserContextType {

    userId: string;

    userName: string;

    setUserName: React.Dispatch<React.SetStateAction<string>>;

    avatar: string;

    setAvatar: React.Dispatch<React.SetStateAction<string>>;

}
