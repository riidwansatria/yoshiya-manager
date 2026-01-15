"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SiteHeaderProps {
    reservationCount?: number;
}

export function SiteHeader({ reservationCount }: SiteHeaderProps) {
    const pathname = usePathname();

    return (
        <header className="border-b bg-card sticky top-0 z-20 no-print">
            <div className="container mx-auto px-4 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">予約管理</h1>
                            <p className="text-muted-foreground text-sm">
                                Yoshiya Reservation Manager
                            </p>
                        </div>
                        <nav className="flex gap-4">
                            <Button variant="ghost" asChild>
                                <Link
                                    href="/"
                                    className={cn(
                                        "font-medium",
                                        pathname === "/" ? "text-primary bg-accent/50" : "text-muted-foreground hover:text-primary"
                                    )}
                                >
                                    予約一覧
                                </Link>
                            </Button>
                            <Button variant="ghost" asChild>
                                <Link
                                    href="/reports"
                                    className={cn(
                                        "font-medium",
                                        pathname?.startsWith("/reports") ? "text-primary bg-accent/50" : "text-muted-foreground hover:text-primary"
                                    )}
                                >
                                    レポート
                                </Link>
                            </Button>
                            <Button variant="ghost" asChild>
                                <Link
                                    href="/settings"
                                    className={cn(
                                        "font-medium",
                                        pathname?.startsWith("/settings") ? "text-primary bg-accent/50" : "text-muted-foreground hover:text-primary"
                                    )}
                                >
                                    設定
                                </Link>
                            </Button>
                        </nav>
                    </div>
                </div>
            </div>
        </header>
    );
}
