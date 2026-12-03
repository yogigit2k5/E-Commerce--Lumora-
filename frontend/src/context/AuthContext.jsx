import { useEffect, useState } from "react";

import { AuthContext } from "./auth";

import {
    loginUser,
    registerUser,
    getCurrentUser,
    updateProfile
} from "../services/api";

function AuthProvider({ children }) {

    const [user, setUser] = useState(null);

    const [loading, setLoading] = useState(
        () => Boolean(
            sessionStorage.getItem("lumoraToken")
        )
    );

    useEffect(() => {

        const token =
            sessionStorage.getItem("lumoraToken");

        if (!token) return;

        let active = true;

        getCurrentUser()

            .then(data => {
                if (active) {
                    setUser(data.user);
                }
            })

            .catch(() => {
                if (active) {
                    sessionStorage.removeItem("lumoraToken");
                    setUser(null);
                }
            })

            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };

    }, []);

    const saveSession = (data) => {

        sessionStorage.setItem(
            "lumoraToken",
            data.token
        );

        setUser(data.user);
    };

    const login = async (credentials) => {

        const data = await loginUser(credentials);

        saveSession(data);

        return data;
    };

    const register = async (credentials) => {

        const data = await registerUser(credentials);

        saveSession(data);

        return data;
    };

    const logout = () => {

        sessionStorage.removeItem("lumoraToken");

        setUser(null);
    };

    const saveProfile = async (profile) => {

        const data = await updateProfile(profile);

        setUser(data.user);

        return data;
    };

    return (

        <AuthContext.Provider value={{
            user,
            loading,
            login,
            register,
            logout,
            saveProfile
        }}>

            {children}

        </AuthContext.Provider>
    );
}

export default AuthProvider;