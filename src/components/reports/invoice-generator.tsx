"use client";

import * as React from "react";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Printer } from "lucide-react";
import { Reservation } from "@/lib/types";

interface InvoiceGeneratorProps {
    reservations: Reservation[];
}

export function InvoiceGenerator({ reservations }: InvoiceGeneratorProps) {
    const [selectedId, setSelectedId] = React.useState<string>("");

    // Get confirmed reservations only
    const confirmedReservations = React.useMemo(() => {
        return reservations.filter(r => r.status === "予約" || r.status === "完了");
    }, [reservations]);

    // Get selected reservation
    const selectedReservation = React.useMemo(() => {
        return confirmedReservations.find(r => r.id === selectedId) || null;
    }, [selectedId, confirmedReservations]);

    const handlePrint = () => {
        window.print();
    };

    // Calculate totals
    const calculateTotals = (reservation: Reservation) => {
        const activeMenus = reservation.menus.filter(m => m.name && m.quantity > 0);

        // Use unit price * quantity for each menu item
        const subtotal = activeMenus.reduce((sum, menu) => {
            return sum + (reservation.unitPrice * menu.quantity);
        }, 0);

        // If no menus, fall back to budget
        const finalSubtotal = subtotal > 0 ? subtotal : reservation.budget;
        const tax = Math.floor(finalSubtotal * 0.1);
        const total = finalSubtotal + tax;

        return { subtotal: finalSubtotal, tax, total, activeMenus };
    };

    const invoiceNumber = selectedReservation
        ? `INV-${selectedReservation.id}`
        : "";

    const issueDate = format(new Date(), "yyyy年MM月dd日", { locale: ja });

    return (
        <div className="space-y-6">
            {/* Controls - Hidden in print */}
            <div className="flex items-center justify-between no-print">
                <div className="flex items-center gap-4">
                    <h2 className="text-xl font-bold">請求書（インボイス）</h2>
                    <div className="flex items-center gap-2">
                        <Label htmlFor="reservation-select" className="sr-only">予約を選択</Label>
                        <Select value={selectedId} onValueChange={setSelectedId}>
                            <SelectTrigger id="reservation-select" className="w-[300px]">
                                <SelectValue placeholder="予約を選択してください" />
                            </SelectTrigger>
                            <SelectContent>
                                {confirmedReservations.map(r => (
                                    <SelectItem key={r.id} value={r.id}>
                                        {r.date} - {r.groupName} ({r.guestCount}名)
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <Button onClick={handlePrint} disabled={!selectedReservation}>
                    <Printer className="mr-2 h-4 w-4" />
                    印刷する
                </Button>
            </div>

            {/* Invoice Preview */}
            <div className="border rounded-md bg-white p-8 min-h-[700px] print:border-none print:p-0">
                {!selectedReservation ? (
                    <div className="text-center py-20 text-muted-foreground">
                        予約を選択して請求書をプレビューしてください
                    </div>
                ) : (
                    <div className="max-w-[800px] mx-auto">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <h1 className="text-4xl font-bold tracking-wider mb-2">請 求 書</h1>
                            <p className="text-sm text-muted-foreground">INVOICE</p>
                        </div>

                        {/* Invoice Info Row */}
                        <div className="flex justify-between mb-8">
                            <div className="space-y-1">
                                <p className="text-lg font-bold border-b-2 border-black pb-1 inline-block">
                                    {selectedReservation.companyName || selectedReservation.groupName} 御中
                                </p>
                                {selectedReservation.companyName && (
                                    <p className="text-sm">{selectedReservation.groupName} 様</p>
                                )}
                                <p className="text-sm">{selectedReservation.address}</p>
                            </div>
                            <div className="text-right space-y-1 text-sm">
                                <p><span className="font-medium">請求書番号:</span> {invoiceNumber}</p>
                                <p><span className="font-medium">発行日:</span> {issueDate}</p>
                                <p><span className="font-medium">予約日:</span> {selectedReservation.date}</p>
                            </div>
                        </div>

                        {/* Grand Total Highlight */}
                        <div className="bg-gray-100 p-4 rounded-lg mb-8 text-center">
                            <p className="text-sm text-muted-foreground mb-1">ご請求金額（税込）</p>
                            <p className="text-3xl font-bold">
                                ¥{calculateTotals(selectedReservation).total.toLocaleString()}
                            </p>
                        </div>

                        {/* Items Table */}
                        <table className="w-full border-collapse mb-6">
                            <thead>
                                <tr className="bg-gray-50 border-y border-black">
                                    <th className="p-3 text-left">品目</th>
                                    <th className="p-3 text-right w-[80px]">数量</th>
                                    <th className="p-3 text-right w-[120px]">単価</th>
                                    <th className="p-3 text-right w-[120px]">金額</th>
                                </tr>
                            </thead>
                            <tbody>
                                {calculateTotals(selectedReservation).activeMenus.length > 0 ? (
                                    calculateTotals(selectedReservation).activeMenus.map((menu, idx) => (
                                        <tr key={idx} className="border-b">
                                            <td className="p-3">
                                                {menu.name}
                                                {menu.note && <span className="text-xs text-muted-foreground ml-2">({menu.note})</span>}
                                            </td>
                                            <td className="p-3 text-right">{menu.quantity}</td>
                                            <td className="p-3 text-right">¥{selectedReservation.unitPrice.toLocaleString()}</td>
                                            <td className="p-3 text-right">¥{(selectedReservation.unitPrice * menu.quantity).toLocaleString()}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr className="border-b">
                                        <td className="p-3">ご予約料金</td>
                                        <td className="p-3 text-right">{selectedReservation.guestCount}</td>
                                        <td className="p-3 text-right">-</td>
                                        <td className="p-3 text-right">¥{selectedReservation.budget.toLocaleString()}</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>

                        {/* Totals */}
                        <div className="flex justify-end mb-8">
                            <div className="w-[300px] space-y-2">
                                <div className="flex justify-between py-2 border-b">
                                    <span>小計</span>
                                    <span>¥{calculateTotals(selectedReservation).subtotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between py-2 border-b">
                                    <span>消費税（10%）</span>
                                    <span>¥{calculateTotals(selectedReservation).tax.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between py-2 font-bold text-lg">
                                    <span>合計</span>
                                    <span>¥{calculateTotals(selectedReservation).total.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>

                        {/* Notes */}
                        {selectedReservation.requests && (
                            <div className="mb-8 p-4 bg-gray-50 rounded-lg">
                                <p className="text-sm font-medium mb-1">備考</p>
                                <p className="text-sm whitespace-pre-wrap">{selectedReservation.requests}</p>
                            </div>
                        )}

                        {/* Footer - Restaurant Info */}
                        <div className="border-t pt-6 text-sm text-center text-muted-foreground">
                            <p className="font-medium text-foreground">よしや</p>
                            <p>〒600-0000 京都市中京区○○町123</p>
                            <p>TEL: 075-123-4567 | FAX: 075-123-4568</p>
                        </div>
                    </div>
                )}
            </div>

            <style jsx global>{`
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 15mm;
                    }
                    body {
                        print-color-adjust: exact;
                        -webkit-print-color-adjust: exact;
                    }
                    .no-print {
                        display: none !important;
                    }
                    header, footer {
                        display: none !important;
                    }
                }
            `}</style>
        </div>
    );
}
