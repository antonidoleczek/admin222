"use client";

import { SetStateAction, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cloneDefaultSiteData, normalizeSiteData, SiteData } from "./site-data";

type ApiResponse = {
  data?: SiteData;
  error?: string;
};

async function fetchSiteData() {
  const response = await fetch("/api/site-data", { cache: "no-store" });
  const payload = (await response.json()) as ApiResponse;

  if (!response.ok || !payload.data) {
    throw new Error(payload.error ?? "Nie udalo sie pobrac danych strony");
  }

  return normalizeSiteData(payload.data);
}

async function persistSiteData(data: SiteData, password: string) {
  const response = await fetch("/api/site-data", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "x-admin-password": password
    },
    body: JSON.stringify({ data })
  });
  const payload = (await response.json()) as ApiResponse;

  if (!response.ok || !payload.data) {
    throw new Error(payload.error ?? "Nie udalo sie zapisac danych strony");
  }

  return normalizeSiteData(payload.data);
}

export function useSiteData() {
  const [data, setLocalData] = useState<SiteData>(() => cloneDefaultSiteData());
  const [isReady, setIsReady] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const dataRef = useRef(data);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        const remoteData = await fetchSiteData();

        if (isMounted) {
          setLocalData(remoteData);
          setError("");
        }
      } catch (loadError) {
        if (isMounted) {
          setError(loadError instanceof Error ? loadError.message : "Nie udalo sie pobrac danych strony");
        }
      } finally {
        if (isMounted) {
          setIsReady(true);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const saveData = useCallback(async (updater: SetStateAction<SiteData>, password: string) => {
    const previousData = dataRef.current;
    const nextData = typeof updater === "function" ? updater(previousData) : updater;

    setLocalData(nextData);
    setIsSaving(true);
    setError("");

    try {
      const savedData = await persistSiteData(nextData, password);
      setLocalData(savedData);
      return savedData;
    } catch (saveError) {
      setLocalData(previousData);
      const message = saveError instanceof Error ? saveError.message : "Nie udalo sie zapisac danych strony";
      setError(message);
      throw new Error(message);
    } finally {
      setIsSaving(false);
    }
  }, []);

  return useMemo(
    () => ({
      data,
      error,
      isReady,
      isSaving,
      saveData,
      resetData: (password: string) => saveData(cloneDefaultSiteData(), password)
    }),
    [data, error, isReady, isSaving, saveData]
  );
}
