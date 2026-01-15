"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SiteHeader } from "@/components/header/site-header";
import { DailyReport } from "@/components/reports/daily-report";
import { MenuSummary } from "@/components/reports/menu-summary";
import { InvoiceGenerator } from "@/components/reports/invoice-generator";
import seedData from "@/data/seed-data.json";
import { Reservation } from "@/lib/types";

export default function ReportsPage() {
    // In a real app, this would fetch from an API or database
    const reservations = seedData as Reservation[];

    return (
        <div className="min-h-screen bg-background">
            <SiteHeader reservationCount={reservations.length} />

            <div className="container mx-auto px-4 py-8">
                <div className="mb-6">
                    <h1 className="text-3xl font-bold tracking-tight">レポート</h1>
                    <p className="text-muted-foreground">
                        予約日報、料理集計表、請求書を作成・印刷します。
                    </p>
                </div>

                <Tabs defaultValue="daily" className="w-full">
                    <TabsList className="grid w-full max-w-[600px] grid-cols-3">
                        <TabsTrigger value="daily">上下表（予約日報）</TabsTrigger>
                        <TabsTrigger value="menu">道具出し（料理集計）</TabsTrigger>
                        <TabsTrigger value="invoice">請求書</TabsTrigger>
                    </TabsList>
                    <TabsContent value="daily" className="mt-6">
                        <DailyReport reservations={reservations} />
                    </TabsContent>
                    <TabsContent value="menu" className="mt-6">
                        <MenuSummary reservations={reservations} />
                    </TabsContent>
                    <TabsContent value="invoice" className="mt-6">
                        <InvoiceGenerator reservations={reservations} />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}

