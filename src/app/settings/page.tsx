"use client";

import React from "react";
import { useColumnPreferences } from "@/hooks/use-column-preferences";
import { SiteHeader } from "@/components/header/site-header";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft, GripVertical } from "lucide-react";
import Link from "next/link";
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// Column labels for display
const COLUMN_LABELS: Record<string, string> = {
    isConfirmed: "確認 (Checkbox)",
    status: "ステータス",
    date: "予約日",
    time: "予約時間",
    room: "部屋",
    groupName: "団体名",
    companyName: "会社名",
    guestCount: "人数",
    contactName: "担当者",
    phone: "電話番号",
    email: "Email",
    menu1Name: "お料理名1",
    menu1Qty: "数量",
    formattedBudget: "予算",
    requests: "ご要望欄",
    actions: "Actions (⋮)",
};

interface SortableItemProps {
    id: string;
    isVisible: boolean;
    onToggle: (id: string) => void;
}

function SortableItem({ id, isVisible, onToggle }: SortableItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="flex items-center justify-between p-3 mb-2 bg-card border rounded-md shadow-sm"
        >
            <div className="flex items-center gap-3">
                <div {...attributes} {...listeners} className="cursor-grab hover:text-primary">
                    <GripVertical className="h-5 w-5 text-muted-foreground" />
                </div>
                <span className="font-medium">{COLUMN_LABELS[id] || id}</span>
            </div>
            <Switch
                checked={isVisible}
                onCheckedChange={() => onToggle(id)}
            />
        </div>
    );
}

export default function SettingsPage() {
    const { columnOrder, hiddenColumns, toggleColumn, setColumnOrder, isLoaded } = useColumnPreferences();

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            setColumnOrder((items) => {
                const oldIndex = items.indexOf(active.id as string);
                const newIndex = items.indexOf(over.id as string);
                return arrayMove(items, oldIndex, newIndex);
            });
        }
    };

    if (!isLoaded) return <div className="p-8">Loading settings...</div>;

    return (
        <div className="min-h-screen bg-background">
            <SiteHeader reservationCount={0} /> {/* Ideally pass count or changing SiteHeader to not need it */}

            <div className="container mx-auto px-4 py-6 max-w-2xl">
                <div className="mb-6">
                    <Link href="/">
                        <Button variant="ghost" size="sm" className="gap-2">
                            <ArrowLeft className="h-4 w-4" />
                            予約一覧に戻る
                        </Button>
                    </Link>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>テーブル列設定</CardTitle>
                        <CardDescription>
                            予約一覧テーブルに表示する項目とその順序を設定します。
                            ドラッグ＆ドロップで並べ替え、スイッチで表示/非表示を切り替えられます。
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={columnOrder}
                                strategy={verticalListSortingStrategy}
                            >
                                <div className="space-y-1">
                                    {columnOrder.map((id) => (
                                        <SortableItem
                                            key={id}
                                            id={id}
                                            isVisible={!hiddenColumns.includes(id)}
                                            onToggle={toggleColumn}
                                        />
                                    ))}
                                </div>
                            </SortableContext>
                        </DndContext>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
