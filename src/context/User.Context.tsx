import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import type { UserContextType } from "./interfaces/User.Context.Type.js";

const UserContext = createContext<UserContextType | undefined>(undefined);

const USER_NAME_KEY = "app_user_name";
const USER_AVATAR_KEY = "app_user_avatar";

export const UserProvider = ({ children }: { children: React.ReactNode }): React.JSX.Element => {
    const [userName, setUserName] = useState<string>(() => {
        return localStorage.getItem(USER_NAME_KEY) || "Гость";
    });

    const [avatar, setAvatar] = useState<string>(() => {
        return localStorage.getItem(USER_AVATAR_KEY) || "";
    });

    const userId = useMemo(() => {
        const normalized = userName.trim().toLowerCase();
        return normalized ? `user_${normalized}` : "user_guest";
    }, [userName]);

    useEffect(() => {
        localStorage.setItem(USER_NAME_KEY, userName);
    }, [userName]);

    useEffect(() => {
        try {
            if (avatar) {
                localStorage.setItem(USER_AVATAR_KEY, avatar);
            } else {
                localStorage.removeItem(USER_AVATAR_KEY);
            }
        } catch (e) {
            console.error("Не удалось сохранить аватар в localStorage:", e);
        }
    }, [avatar]);

    return (
        <UserContext.Provider value={{ userId, userName, setUserName, avatar, setAvatar }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = (): UserContextType => {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error("useUser должен использоваться внутри UserProvider");
    }
    return context;
};
