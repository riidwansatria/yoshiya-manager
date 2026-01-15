"use client";

import * as React from "react";
import { format } from "date-fns";
import { ja } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { CalendarIcon, Printer } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reservation } from "@/lib/types";

interface MenuSummaryProps {
    reservations: Reservation[];
}

export function MenuSummary({ reservations }: MenuSummaryProps) {
    const [date, setDate] = React.useState<Date>(new Date());

    // Aggregate menu items for the selected date
    const summaryData = React.useMemo(() => {
        const targetDate = format(date, "yyyy-MM-dd");
        const filtered = reservations.filter(
            (r) => r.date === targetDate && r.status === "予約"
        );

        const summaryMap = new Map<string, { name: string; quantity: number; note: string }>();

        filtered.forEach((reservation) => {
            reservation.menus.forEach((menu) => {
                if (menu.name && menu.quantity > 0) {
                    // Key based on name AND note to distinguish variants
                    const key = `${menu.name}||${menu.note}`;
                    const existing = summaryMap.get(key);

                    if (existing) {
                        existing.quantity += menu.quantity;
                    } else {
                        summaryMap.set(key, { ...menu });
                    }
                }
            });
        });

        // Convert map to array and sort by name then note
        return Array.from(summaryMap.values()).sort((a, b) => {
            const nameCompare = a.name.localeCompare(b.name, "ja");
            if (nameCompare !== 0) return nameCompare;
            return a.note.localeCompare(b.note, "ja");
        });
    }, [date, reservations]);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between no-print">
                <div className="flex items-center gap-4">
                    <h2 className="text-xl font-bold">道具出し（料理集計）</h2>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant={"outline"}
                                className={cn(
                                    "w-[240px] justify-start text-left font-normal",
                                    !date && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date ? format(date, "PPP", { locale: ja }) : <span>日付を選択</span>}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={date}
                                onSelect={(d) => d && setDate(d)}
                                initialFocus
                                locale={ja}
                            />
                        </PopoverContent>
                    </Popover>
                </div>
                <Button onClick={handlePrint}>
                    <Printer className="mr-2 h-4 w-4" />
                    印刷する
                </Button>
            </div>

            {/* Report Content - Visible in print */}
            <div className="border rounded-md bg-white p-8 min-h-[500px] print:border-none print:p-0">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold border-b-2 border-black inline-block pb-1">
                        道具出し集計表
                    </h1>
                    <p className="mt-2 text-lg">
                        対象日: {format(date, "yyyy年MM月dd日 (EEE)", { locale: ja })}
                    </p>
                </div>

                {summaryData.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground">
                        この日の確定済み予約料理はありません。
                    </div>
                ) : (
                    <div className="w-full max-w-3xl mx-auto">
                        <table className="w-full border-collapse border border-black text-sm">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="border border-black p-3 text-left">料理名</th>
                                    <th className="border border-black p-3 w-[100px] text-center">合計数量</th>
                                    <th className="border border-black p-3 w-[200px] text-left">料理備考</th>
                                </tr>
                            </thead>
                            <tbody>
                                {summaryData.map((item, index) => (
                                    <React.Fragment key={index}>
                                        <tr className="border border-black">
                                            <td className="border border-black p-3 font-medium text-lg">
                                                {item.name}
                                            </td>
                                            <td className="border border-black p-3 text-center text-lg font-bold">
                                                {item.quantity}
                                            </td>
                                            <td className="border border-black p-3">
                                                {item.note}
                                            </td>
                                        </tr>
                                        {/* Add empty row for spacing/checking per AppScript behavior (it adds empty row) */}
                                        <tr className="border border-black h-8 bg-gray-50/30">
                                            <td className="border border-black"></td>
                                            <td className="border border-black"></td>
                                            <td className="border border-black"></td>
                                        </tr>
                                    </React.Fragment>
                                ))}
                            </tbody>
                        </table>

                        <div className="mt-4 text-right">
                            <p className="font-bold">
                                総品数: {summaryData.reduce((sum, item) => sum + item.quantity, 0)} 食
                            </p>
                        </div>
                    </div>
                )}
            </div>

            <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          body {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          /* Hide standard layout headers/footers if any */
          header, footer {
            display: none !important;
          }
        }
      `}</style>
        </div>
    );
}
