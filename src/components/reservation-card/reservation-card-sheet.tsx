"use client";

import * as React from "react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Reservation, ReservationStatus, ROOM_OPTIONS } from "@/lib/types";
import { Save, X } from "lucide-react";

interface ReservationCardSheetProps {
    reservation: Reservation | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: (reservation: Reservation) => void;
}

const STATUS_OPTIONS: ReservationStatus[] = [
    "新規お問い合わせ",
    "予約",
    "キャンセル",
    "完了",
];

export function ReservationCardSheet({
    reservation,
    open,
    onOpenChange,
    onSave,
}: ReservationCardSheetProps) {
    const [formData, setFormData] = React.useState<Reservation | null>(null);

    React.useEffect(() => {
        if (reservation) {
            setFormData({
                ...reservation,
                menus: reservation.menus || [
                    { name: "", quantity: 0, note: "" },
                    { name: "", quantity: 0, note: "" },
                    { name: "", quantity: 0, note: "" },
                    { name: "", quantity: 0, note: "" },
                    { name: "", quantity: 0, note: "" },
                    { name: "", quantity: 0, note: "" },
                ]
            });
        }
    }, [reservation]);

    if (!formData) return null;

    const handleChange = (field: keyof Reservation, value: string | number | boolean) => {
        setFormData((prev) => (prev ? { ...prev, [field]: value } : null));
    };

    const handleMenuChange = (index: number, field: "name" | "quantity" | "note", value: string | number) => {
        setFormData((prev) => {
            if (!prev) return null;
            const newMenus = [...prev.menus];
            newMenus[index] = { ...newMenus[index], [field]: value };
            return { ...prev, menus: newMenus };
        });
    };

    const handleSave = () => {
        if (formData) {
            onSave(formData);
            onOpenChange(false);
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-[600px] sm:max-w-[600px] pt-12 flex flex-col h-screen">
                <SheetHeader className="shrink-0">
                    <SheetTitle className="text-xl">
                        予約カルテ — {formData.groupName || "新規"}
                    </SheetTitle>
                    <SheetDescription>
                        ID: {formData.id} | 作成日: {new Date(formData.timestamp).toLocaleDateString("ja-JP")}
                    </SheetDescription>
                </SheetHeader>

                <ScrollArea className="flex-1 pr-4 my-4 overflow-auto">
                    <div className="space-y-6 p-4">
                        {/* Status & Confirmation */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="status">ステータス</Label>
                                <Select
                                    value={formData.status}
                                    onValueChange={(value) => handleChange("status", value as ReservationStatus)}
                                >
                                    <SelectTrigger id="status">
                                        <SelectValue placeholder="選択してください" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {STATUS_OPTIONS.map((status) => (
                                            <SelectItem key={status} value={status}>
                                                {status}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="room">部屋</Label>
                                <Select
                                    value={formData.room}
                                    onValueChange={(value) => handleChange("room", value)}
                                >
                                    <SelectTrigger id="room">
                                        <SelectValue placeholder="選択してください" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {ROOM_OPTIONS.map((room) => (
                                            <SelectItem key={room} value={room}>
                                                {room}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Date & Time */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="date">予約日</Label>
                                <Input
                                    id="date"
                                    type="date"
                                    value={formData.date}
                                    onChange={(e) => handleChange("date", e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="time">予約時間</Label>
                                <Input
                                    id="time"
                                    type="time"
                                    value={formData.time}
                                    onChange={(e) => handleChange("time", e.target.value)}
                                />
                            </div>
                        </div>

                        <Separator />

                        {/* Customer Info */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">お客様情報</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="groupName">団体名（お客様名）</Label>
                                    <Input
                                        id="groupName"
                                        value={formData.groupName}
                                        onChange={(e) => handleChange("groupName", e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="companyName">法人名（旅行会社名）</Label>
                                    <Input
                                        id="companyName"
                                        value={formData.companyName}
                                        onChange={(e) => handleChange("companyName", e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="guestCount">お客様人数</Label>
                                    <Input
                                        id="guestCount"
                                        type="number"
                                        value={formData.guestCount}
                                        onChange={(e) => handleChange("guestCount", parseInt(e.target.value) || 0)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="tourGuideCount">添乗員人数</Label>
                                    <Input
                                        id="tourGuideCount"
                                        type="number"
                                        value={formData.tourGuideCount}
                                        onChange={(e) => handleChange("tourGuideCount", parseInt(e.target.value) || 0)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="contactName">担当者名</Label>
                                    <Input
                                        id="contactName"
                                        value={formData.contactName}
                                        onChange={(e) => handleChange("contactName", e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Contact Info */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">連絡先</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="phone">電話番号</Label>
                                    <Input
                                        id="phone"
                                        value={formData.phone}
                                        onChange={(e) => handleChange("phone", e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="email">メールアドレス</Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => handleChange("email", e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="postalCode">郵便番号</Label>
                                    <Input
                                        id="postalCode"
                                        value={formData.postalCode}
                                        onChange={(e) => handleChange("postalCode", e.target.value)}
                                    />
                                </div>
                                <div className="col-span-2 space-y-2">
                                    <Label htmlFor="address">住所</Label>
                                    <Input
                                        id="address"
                                        value={formData.address}
                                        onChange={(e) => handleChange("address", e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Menu Items */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">お料理</h3>
                            {(formData.menus || []).map((menu, index) => (
                                <div key={index} className="grid grid-cols-12 gap-2 items-end">
                                    <div className="col-span-5 space-y-1">
                                        <Label htmlFor={`menu-${index}`} className="text-xs">
                                            お料理名{index + 1}
                                        </Label>
                                        <Input
                                            id={`menu-${index}`}
                                            placeholder="料理名"
                                            value={menu.name}
                                            onChange={(e) => handleMenuChange(index, "name", e.target.value)}
                                        />
                                    </div>
                                    <div className="col-span-2 space-y-1">
                                        <Label htmlFor={`qty-${index}`} className="text-xs">
                                            数量
                                        </Label>
                                        <Input
                                            id={`qty-${index}`}
                                            type="number"
                                            placeholder="0"
                                            value={menu.quantity || ""}
                                            onChange={(e) => handleMenuChange(index, "quantity", parseInt(e.target.value) || 0)}
                                        />
                                    </div>
                                    <div className="col-span-5 space-y-1">
                                        <Label htmlFor={`note-${index}`} className="text-xs">
                                            備考
                                        </Label>
                                        <Input
                                            id={`note-${index}`}
                                            placeholder="備考"
                                            value={menu.note}
                                            onChange={(e) => handleMenuChange(index, "note", e.target.value)}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Separator />

                        {/* Pricing */}
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">料金</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="unitPrice">単価</Label>
                                    <Input
                                        id="unitPrice"
                                        type="number"
                                        value={formData.unitPrice || ""}
                                        onChange={(e) => handleChange("unitPrice", parseInt(e.target.value) || 0)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="budget">ご予算</Label>
                                    <Input
                                        id="budget"
                                        type="number"
                                        value={formData.budget || ""}
                                        onChange={(e) => handleChange("budget", parseInt(e.target.value) || 0)}
                                    />
                                </div>
                            </div>
                        </div>

                        <Separator />

                        {/* Requests */}
                        <div className="space-y-2">
                            <Label htmlFor="requests">ご要望欄（注意事項等）</Label>
                            <textarea
                                id="requests"
                                className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                value={formData.requests}
                                onChange={(e) => handleChange("requests", e.target.value)}
                            />
                        </div>
                    </div>
                </ScrollArea>

                <SheetFooter className="mt-4 gap-2 shrink-0">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        <X className="mr-2 h-4 w-4" />
                        キャンセル
                    </Button>
                    <Button onClick={handleSave}>
                        <Save className="mr-2 h-4 w-4" />
                        保存して閉じる
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    );
}
