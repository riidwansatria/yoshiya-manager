"use client";

import { useState, useEffect } from "react";

export interface ColumnPreference {
    id: string;
    isVisible: boolean;
}

const STORAGE_KEY = "yoshiya-column-preferences";

// Default column definition order
const DEFAULT_COLUMN_IDS = [
    "isConfirmed",
    "status",
    "date",
    "time",
    "room",
    "groupName",
    "companyName",
    "guestCount",
    "contactName",
    "phone",
    "email",
    "menu1Name",
    "menu1Qty",
    "formattedBudget",
    "requests",
    "actions"
];

export function useColumnPreferences() {
    const [columnOrder, setColumnOrder] = useState<string[]>(DEFAULT_COLUMN_IDS);
    const [hiddenColumns, setHiddenColumns] = useState<string[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                if (parsed.columnOrder && Array.isArray(parsed.columnOrder)) {
                    // Merge with default to ensure new columns appear if added later
                    const mergedOrder = Array.from(new Set([...parsed.columnOrder, ...DEFAULT_COLUMN_IDS]));
                    setColumnOrder(mergedOrder);
                }
                if (parsed.hiddenColumns && Array.isArray(parsed.hiddenColumns)) {
                    setHiddenColumns(parsed.hiddenColumns);
                }
            }
        } catch (e) {
            console.error("Failed to load column preferences", e);
        } finally {
            setIsLoaded(true);
        }
    }, []);

    // Save to localStorage whenever state changes
    useEffect(() => {
        if (!isLoaded) return;
        try {
            const data = {
                columnOrder,
                hiddenColumns
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.error("Failed to save column preferences", e);
        }
    }, [columnOrder, hiddenColumns, isLoaded]);

    const toggleColumn = (colId: string) => {
        setHiddenColumns(prev => {
            if (prev.includes(colId)) {
                return prev.filter(id => id !== colId);
            } else {
                return [...prev, colId];
            }
        });
    };

    const moveColumn = (fromIndex: number, toIndex: number) => {
        setColumnOrder(prev => {
            const newOrder = [...prev];
            const [moved] = newOrder.splice(fromIndex, 1);
            newOrder.splice(toIndex, 0, moved);
            return newOrder;
        });
    };

    return {
        columnOrder,
        hiddenColumns,
        toggleColumn,
        moveColumn,
        setColumnOrder, // Exposed for DndContext
        isLoaded
    };
}
