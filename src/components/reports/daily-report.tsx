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

interface DailyReportProps {
    reservations: Reservation[];
}

export function DailyReport({ reservations }: DailyReportProps) {
    const [date, setDate] = React.useState<Date>(new Date());

    // Filter reservations: Matches date AND status is "予約" (Confirmed)
    const dailyData = React.useMemo(() => {
        const targetDate = format(date, "yyyy-MM-dd");
        return reservations
            .filter(
                (r) => r.date === targetDate && r.status === "予約"
            )
            .sort((a, b) => a.time.localeCompare(b.time));
    }, [date, reservations]);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between no-print">
                <div className="flex items-center gap-4">
                    <h2 className="text-xl font-bold">上下表（予約日報）</h2>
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
                        予約一覧表 (上下表)
                    </h1>
                    <p className="mt-2 text-lg">
                        対象日: {format(date, "yyyy年MM月dd日 (EEE)", { locale: ja })}
                    </p>
                </div>

                {dailyData.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground">
                        この日の確定済み予約はありません。
                    </div>
                ) : (
                    <div className="w-full overflow-hidden">
                        <table className="w-full border-collapse border border-black text-sm">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="border border-black p-2 w-[100px]">予約日</th>
                                    <th className="border border-black p-2 w-[80px]">部屋</th>
                                    <th className="border border-black p-2 w-[80px]">時間</th>
                                    <th className="border border-black p-2 w-[200px]">団体名</th>
                                    <th className="border border-black p-2 w-[50px]">人数</th>
                                    <th className="border border-black p-2">料理名</th>
                                    <th className="border border-black p-2 w-[50px]">数量</th>
                                    <th className="border border-black p-2 w-[150px]">備考</th>
                                    <th className="border border-black p-2 w-[150px]">旅行会社</th>
                                    <th className="border border-black p-2 w-[150px]">注意事項</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dailyData.map((reservation, rIndex) => {
                                    // Filter out empty menus
                                    const activeMenus = reservation.menus.filter(
                                        (m) => m.name && m.quantity > 0
                                    );

                                    // If no menus, show at least one row
                                    const rowsToRender = activeMenus.length > 0 ? activeMenus : [{ name: "", quantity: "", note: "" }];

                                    return rowsToRender.map((menu, mIndex) => {
                                        const isFirstRow = mIndex === 0;
                                        const rowSpan = rowsToRender.length;

                                        return (
                                            <tr key={`${reservation.id}-${mIndex}`} className={cn(
                                                // Add double border to top of new group (except first group)
                                                rIndex > 0 && isFirstRow ? "border-t-[3px] border-black" : "border border-black"
                                            )}>
                                                {isFirstRow && (
                                                    <>
                                                        <td className="border border-black p-2 align-top bg-white" rowSpan={rowSpan}>
                                                            {reservation.date}
                                                        </td>
                                                        <td className="border border-black p-2 align-top bg-white" rowSpan={rowSpan}>
                                                            {reservation.room}
                                                        </td>
                                                        <td className="border border-black p-2 align-top bg-white" rowSpan={rowSpan}>
                                                            {reservation.time}
                                                        </td>
                                                        <td className="border border-black p-2 align-top bg-white font-medium" rowSpan={rowSpan}>
                                                            {reservation.groupName}
                                                        </td>
                                                        <td className="border border-black p-2 align-top text-center bg-white" rowSpan={rowSpan}>
                                                            {reservation.guestCount}名
                                                        </td>
                                                    </>
                                                )}

                                                {/* Menu Item cells - rendered for each row */}
                                                <td className="border border-black p-2 bg-white">
                                                    {typeof menu === 'object' ? menu.name : ''}
                                                </td>
                                                <td className="border border-black p-2 text-center bg-white">
                                                    {typeof menu === 'object' ? menu.quantity : ''}
                                                </td>
                                                <td className="border border-black p-2 bg-white text-xs">
                                                    {typeof menu === 'object' ? menu.note : ''}
                                                </td>

                                                {isFirstRow && (
                                                    <>
                                                        <td className="border border-black p-2 align-top bg-white text-xs" rowSpan={rowSpan}>
                                                            {reservation.companyName}
                                                        </td>
                                                        <td className="border border-black p-2 align-top bg-white text-xs whitespace-pre-wrap" rowSpan={rowSpan}>
                                                            {reservation.requests}
                                                        </td>
                                                    </>
                                                )}
                                            </tr>
                                        );
                                    });
                                })}
                            </tbody>
                        </table>

                        <div className="mt-4 text-right text-sm">
                            <p>総予約件数: {dailyData.length}件</p>
                            <p>総人数: {dailyData.reduce((sum, r) => sum + r.guestCount, 0)}名</p>
                        </div>
                    </div>
                )}
            </div>

            <style jsx global>{`
        @media print {
          @page {
            size: A4 landscape;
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
