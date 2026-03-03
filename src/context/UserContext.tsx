import React, { createContext, useContext, useState, useEffect } from 'react';
import { localDb } from '../services/localDb';

interface UserContextType {
    user: any;
    updateUser: (data: any) => Promise<void>;
    toggleTheme: () => void;
    loading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadProfile = async () => {
            const profile = await localDb.getUserProfile();
            setUser(profile);
            setLoading(false);
        };
        loadProfile();
    }, []);

    const updateUser = async (data: any) => {
        await localDb.updateUserProfile(data);
        setUser((prev: any) => ({ ...prev, ...data }));
    };

    const toggleTheme = () => {
        const newTheme = user?.theme === 'dark' ? 'light' : 'dark';
        updateUser({ theme: newTheme });
    };

    return (
        <UserContext.Provider value={{ user, updateUser, toggleTheme, loading }}>
            {children}
        </UserContext.Provider>
    );
}

export const useUser = () => {
    const context = useContext(UserContext);
    if (!context) throw new Error('useUser must be used within UserProvider');
    return context;
};
