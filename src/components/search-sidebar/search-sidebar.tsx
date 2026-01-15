"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Search, Edit, X } from "lucide-react";

interface SearchResult {
    rowIndex: number;
    reservation: {
        id: string;
        groupName: string;
        companyName: string;
        date: string;
    };
}

interface SearchSidebarProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSearch: (term: string, type: "group" | "company" | "date") => SearchResult[];
    onEditRow: (rowIndex: number) => void;
}

export function SearchSidebar({
    open,
    onOpenChange,
    onSearch,
    onEditRow,
}: SearchSidebarProps) {
    const [searchTerm, setSearchTerm] = React.useState("");
    const [searchType, setSearchType] = React.useState<"group" | "company" | "date">("group");
    const [results, setResults] = React.useState<SearchResult[]>([]);
    const [rowNumber, setRowNumber] = React.useState("");
    const [isSearching, setIsSearching] = React.useState(false);

    const handleSearch = () => {
        if (!searchTerm.trim()) return;
        setIsSearching(true);
        const searchResults = onSearch(searchTerm, searchType);
        setResults(searchResults);
        setIsSearching(false);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            handleSearch();
        }
    };

    const handleOpenRow = () => {
        const row = parseInt(rowNumber);
        if (row >= 3) {
            onEditRow(row);
        }
    };

    const getPlaceholder = () => {
        switch (searchType) {
            case "group":
                return "例: 田中様ご一行";
            case "company":
                return "例: JTB";
            case "date":
                return "例: 2026-01-20";
        }
    };

    const getSearchInfo = () => {
        switch (searchType) {
            case "group":
                return "団体名（お客様名）で検索";
            case "company":
                return "法人名（旅行会社名）で検索";
            case "date":
                return "予約日で検索 (YYYY-MM-DD)";
        }
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="left" className="w-[400px] sm:max-w-[400px] pt-12">
                <SheetHeader>
                    <SheetTitle>検索＆入力</SheetTitle>
                </SheetHeader>

                <div className="space-y-6 p-4">
                    {/* Search Type Toggle */}
                    <div className="flex rounded-lg bg-muted p-1 gap-1">
                        <Button
                            variant={searchType === "group" ? "default" : "ghost"}
                            size="sm"
                            className="flex-1"
                            onClick={() => setSearchType("group")}
                        >
                            団体名
                        </Button>
                        <Button
                            variant={searchType === "company" ? "default" : "ghost"}
                            size="sm"
                            className="flex-1"
                            onClick={() => setSearchType("company")}
                        >
                            旅行会社
                        </Button>
                        <Button
                            variant={searchType === "date" ? "default" : "ghost"}
                            size="sm"
                            className="flex-1"
                            onClick={() => setSearchType("date")}
                        >
                            日付
                        </Button>
                    </div>

                    {/* Search Input */}
                    <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">{getSearchInfo()}</p>
                        <div className="flex gap-2">
                            <Input
                                placeholder={getPlaceholder()}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyPress={handleKeyPress}
                            />
                            <Button onClick={handleSearch} disabled={isSearching}>
                                <Search className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    <Separator />

                    {/* Quick Row Access */}
                    <div className="space-y-2">
                        <Label>行番号で直接開く</Label>
                        <div className="flex gap-2">
                            <Input
                                type="number"
                                placeholder="例: 15"
                                min={3}
                                value={rowNumber}
                                onChange={(e) => setRowNumber(e.target.value)}
                                onKeyPress={(e) => e.key === "Enter" && handleOpenRow()}
                            />
                            <Button variant="secondary" onClick={handleOpenRow}>
                                開く
                            </Button>
                        </div>
                    </div>

                    <Separator />

                    {/* Search Results */}
                    <div className="space-y-2">
                        <Label>検索結果</Label>
                        {results.length === 0 ? (
                            <div className="text-sm text-muted-foreground text-center py-8 border rounded-lg bg-muted/50">
                                検索語句を入力して検索してください
                            </div>
                        ) : (
                            <ScrollArea className="h-[400px] border rounded-lg">
                                <div className="space-y-1 p-2">
                                    {results.map((result) => (
                                        <div
                                            key={result.rowIndex}
                                            className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                                        >
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-primary">
                                                    行 {result.rowIndex}
                                                </p>
                                                <p className="text-sm truncate">
                                                    {result.reservation.groupName}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {result.reservation.date}
                                                    {result.reservation.companyName && ` | ${result.reservation.companyName}`}
                                                </p>
                                            </div>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => onEditRow(result.rowIndex)}
                                            >
                                                <Edit className="h-3 w-3 mr-1" />
                                                編集
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        )}
                        {results.length > 0 && (
                            <p className="text-xs text-muted-foreground text-center">
                                {results.length} 件の結果
                            </p>
                        )}
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
