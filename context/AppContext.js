"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { initialStartups } from "@/data/startups";
import { initialInvestors } from "@/data/investors";
import {
  auth,
  registerWithEmail,
  loginWithEmail,
  logoutUser,
  subscribeToAuth,
  addStartupToDB,
  listenToStartups,
  updateStartupInDB,
  deleteStartupFromDB,
  seedInitialDataIfEmpty
} from "@/lib/firebase";

const AppContext = createContext();

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}

export function AppProvider({ children }) {
  // 1. Data state (Startups & Investors)
  const [startups, setStartups] = useState(initialStartups);
  const [investors] = useState(initialInvestors);
  
  // Hydration-safe initial state (starts empty so Server and Client HTML match initially)
  const [favorites, setFavorites] = useState([]);

  // 2. Authentication state (Real Firebase User)
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // 3. Search and filter controls
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("All");
  const [selectedBatch, setSelectedBatch] = useState("All");
  const [sortBy, setSortBy] = useState("funding-desc");

  // 4. Safely load favorites from localStorage AFTER initial client mount (prevents hydration mismatch)
  useEffect(() => {
    try {
      const saved = localStorage.getItem("startuphub_favorites");
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    } catch (e) {
      console.warn("localStorage unavailable:", e);
    }
  }, []);

  // 5. Persist favorites to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem("startuphub_favorites", JSON.stringify(favorites));
    } catch (e) {
      console.warn("Failed to persist favorites:", e);
    }
  }, [favorites]);

  // 6. Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = subscribeToAuth((firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          name: firebaseUser.displayName || firebaseUser.email.split("@")[0]
        });
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 7. Connect to Firebase Realtime Database with Automatic De-duplication
  useEffect(() => {
    seedInitialDataIfEmpty().catch((err) =>
      console.warn("Firebase not configured or offline, using fallback data:", err)
    );

    // Live Realtime DB sync
    const unsubscribeDB = listenToStartups((liveStartups) => {
      if (liveStartups && liveStartups.length > 0) {
        // De-duplicate startups by name so they never show twice
        const uniqueStartups = Array.from(
          new Map(liveStartups.map((item) => [item.name, item])).values()
        );
        setStartups(uniqueStartups);
      }
    });

    return () => {
      if (typeof unsubscribeDB === "function") unsubscribeDB();
    };
  }, []);

  // Toggle favorite bookmark
  const toggleFavorite = (startupId) => {
    setFavorites((prev) =>
      prev.includes(startupId) ? prev.filter((id) => id !== startupId) : [...prev, startupId]
    );
  };

  const isFavorite = (startupId) => favorites.includes(startupId);

  // 8. Real Firebase Auth Actions
  const signUp = async (email, password, displayName) => {
    return await registerWithEmail(email, password, displayName);
  };

  const signIn = async (email, password) => {
    return await loginWithEmail(email, password);
  };

  const logout = async () => {
    return await logoutUser();
  };

  // 9. Realtime Database CRUD Actions
  // [C]REATE
  const createStartup = async (startupData) => {
    try {
      return await addStartupToDB(startupData);
    } catch (err) {
      console.warn("Firebase create fallback:", err);
      const newLocal = { ...startupData, id: `local_${Date.now()}` };
      setStartups((prev) => [newLocal, ...prev]);
      return newLocal;
    }
  };

  // [U]PDATE
  const updateStartup = async (id, updatedData) => {
    try {
      await updateStartupInDB(id, updatedData);
    } catch (err) {
      console.warn("Firebase update fallback:", err);
      setStartups((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...updatedData } : s))
      );
    }
  };

  // [D]ELETE
  const deleteStartup = async (id) => {
    try {
      await deleteStartupFromDB(id);
    } catch (err) {
      console.warn("Firebase delete fallback:", err);
      setStartups((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const value = {
    startups,
    investors,
    favorites,
    toggleFavorite,
    isFavorite,
    user,
    authLoading,
    signUp,
    signIn,
    logout,
    createStartup,
    updateStartup,
    deleteStartup,
    searchQuery,
    setSearchQuery,
    selectedIndustry,
    setSelectedIndustry,
    selectedBatch,
    setSelectedBatch,
    sortBy,
    setSortBy
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}