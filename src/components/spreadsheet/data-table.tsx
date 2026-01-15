"use client";

import "@glideapps/glide-data-grid/dist/index.css";
import "@glideapps/glide-data-grid-cells/dist/index.css";

import * as React from "react";
import dynamic from "next/dynamic";
import {
    GridCell,
    GridCellKind,
    GridColumn,
    Item,
    EditableGridCell,
    GridSelection,
    Rectangle,
} from "@glideapps/glide-data-grid";
import { DropdownCell, DatePickerCell } from "@glideapps/glide-data-grid-cells";

import {
    Search,
    FileText,
    RefreshCcw,
} from "lucide-react";
import { toast } from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Reservation, ReservationStatus, ROOM_OPTIONS, createEmptyReservation } from "@/lib/types";

// Dynamic import to fix "window is not defined"
const DataEditor = dynamic(
    () => import("@glideapps/glide-data-grid").then((mod) => mod.DataEditor),
    { ssr: false }
);

const STATUS_OPTIONS: ReservationStatus[] = [
    "新規お問い合わせ",
    "予約",
    "キャンセル",
    "完了",
];

const getStatusColor = (status: string) => {
    switch (status) {
        case "新規お問い合わせ": return "#fef9c3"; // yellow-100
        case "予約": return "#dcfce7"; // green-100
        case "キャンセル": return "#fee2e2"; // red-100
        case "完了": return "#f3f4f6"; // gray-100
        default: return "#ffffff";
    }
};

const customRenderers = [DropdownCell, DatePickerCell];

interface DataTableProps {
    data: Reservation[];
    onUpdate: (id: string, field: string, value: string | number | boolean) => void;
    onOpenKarte: (reservation: Reservation) => void;
    onOpenSearch: () => void;
}

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useColumnPreferences } from "@/hooks/use-column-preferences";
import orderBy from "lodash/orderBy";


// ... (DataTable component start)

export function DataTable({ data, onUpdate, onOpenKarte, onOpenSearch }: DataTableProps) {
    const [searchQuery, setSearchQuery] = React.useState("");
    const [statusFilter, setStatusFilter] = React.useState<string>("all");
    const [roomFilter, setRoomFilter] = React.useState<string>("all");
    const [sortCols, setSortCols] = React.useState<{ id: string, dir: "asc" | "desc" }[]>([]);
    const [selection, setSelection] = React.useState<GridSelection | undefined>(undefined);

    const { columnOrder, hiddenColumns, isLoaded } = useColumnPreferences();

    // Filter logic
    const filteredRows = React.useMemo(() => {
        let rows = data;

        // 1. Text Search
        if (searchQuery) {
            const lowerQ = searchQuery.toLowerCase();
            rows = rows.filter(r =>
                r.groupName.toLowerCase().includes(lowerQ) ||
                r.companyName.toLowerCase().includes(lowerQ)
            );
        }

        // 2. Status Filter
        if (statusFilter && statusFilter !== "all") {
            rows = rows.filter(r => r.status === statusFilter);
        }

        // 3. Room Filter
        if (roomFilter && roomFilter !== "all") {
            rows = rows.filter(r => r.room === roomFilter);
        }

        // 4. Sorting
        if (sortCols.length > 0) {
            const sortId = sortCols[0].id;
            const sortDir = sortCols[0].dir;

            // Special sorting for numeric/date if needed, but lodash handles most well
            // For custom formatted columns like 'formattedBudget', sort by 'budget'
            const sortKey = sortId === "formattedBudget" ? "budget" : sortId;

            rows = orderBy(rows, [sortKey], [sortDir]);
        }

        return rows;
    }, [data, searchQuery, statusFilter, roomFilter, sortCols]);

    // Unique Rooms for Filter
    const roomOptions = React.useMemo(() => {
        const rooms = new Set(data.map(r => r.room).filter(Boolean)); // Filter out null/undefined rooms
        return Array.from(rooms).sort();
    }, [data]);

    // Define Base Columns (Actions at END)
    const baseColumns: GridColumn[] = React.useMemo(() => [
        { title: "確認", id: "isConfirmed", width: 60 },
        { title: "ステータス", id: "status", width: 140 },
        { title: "予約日", id: "date", width: 120 },
        { title: "予約時間", id: "time", width: 100 },
        { title: "部屋", id: "room", width: 100 },
        { title: "団体名", id: "groupName", width: 200 },
        { title: "会社名", id: "companyName", width: 180 },
        { title: "人数", id: "guestCount", width: 80 },
        { title: "担当者", id: "contactName", width: 120 },
        { title: "電話番号", id: "phone", width: 140 },
        { title: "Email", id: "email", width: 180 },
        { title: "お料理名1", id: "menu1Name", width: 160 },
        { title: "数量", id: "menu1Qty", width: 60 },
        { title: "予算", id: "formattedBudget", width: 100 },
        { title: "ご要望欄", id: "requests", width: 200 },
        { title: "Actions", id: "actions", width: 60 },
    ], []);

    // Compute Visible & Ordered Columns
    const columns = React.useMemo(() => {
        if (!isLoaded) return baseColumns; // Avoid layout shift if possible, or show default

        // Map id -> column
        const colMap = new Map(baseColumns.map(c => [c.id, c]));

        // Filter out unknown IDs just in case, and hidden ones
        const visibleIds = columnOrder.filter(id => colMap.has(id) && !hiddenColumns.includes(id));

        // Map back to columns and add sort icons
        return visibleIds.map(id => {
            const col = colMap.get(id)!;
            const sortState = sortCols.find(s => s.id === id);
            if (sortState) {
                return {
                    ...col,
                    title: `${col.title} ${sortState.dir === "asc" ? "↑" : "↓"}`
                };
            }
            return col;
        });
    }, [baseColumns, columnOrder, hiddenColumns, isLoaded, sortCols]);

    const onHeaderClicked = React.useCallback((colIndex: number, event: any) => {
        const col = columns[colIndex];
        if (!col) return;
        const id = col.id;

        if (id === "actions") return; // Don't sort Actions

        setSortCols(prev => {
            const existing = prev.find(s => s.id === id);
            if (existing) {
                if (existing.dir === "asc") return [{ id: id, dir: "desc" }] as { id: string, dir: "asc" | "desc" }[];
                return []; // Toggle off
            }
            return [{ id: id, dir: "asc" }] as { id: string, dir: "asc" | "desc" }[];
        });
    }, [columns]);

    // Get Cell Content
    const getCellContent = React.useCallback((cell: Item): GridCell => {
        const [col, row] = cell;
        const r = filteredRows[row];

        if (!r) return { kind: GridCellKind.Loading, allowOverlay: false };

        // Safe check for valid column access
        if (col >= columns.length) return { kind: GridCellKind.Loading, allowOverlay: false };

        const colId = columns[col].id ?? "";

        if (colId === "isConfirmed") {
            return {
                kind: GridCellKind.Boolean,
                data: r.isConfirmed,
                allowOverlay: false,
                contentAlign: "center",
            };
        }

        if (colId === "status") {
            return {
                kind: GridCellKind.Custom,
                allowOverlay: true,
                copyData: r.status,
                data: {
                    kind: "dropdown-cell",
                    allowedValues: STATUS_OPTIONS,
                    value: r.status
                },
                themeOverride: {
                    bgCell: getStatusColor(r.status)
                }
            };
        }

        if (colId === "room") {
            return {
                kind: GridCellKind.Custom,
                allowOverlay: true,
                copyData: r.room || "",
                data: {
                    kind: "dropdown-cell",
                    allowedValues: ["", ...ROOM_OPTIONS],
                    value: r.room || ""
                }
            };
        }

        if (colId === "date") {
            return {
                kind: GridCellKind.Custom,
                allowOverlay: true,
                copyData: r.date,
                data: {
                    kind: "date-picker-cell",
                    date: r.date ? new Date(r.date) : new Date(),
                    displayDate: r.date,
                    format: "date"
                }
            };
        }

        if (colId === "time") {
            // Parse time string "HH:mm" to Date object
            const today = new Date();
            const [hours, minutes] = (r.time || "00:00").split(":").map(Number);
            const timeDate = new Date(today.getFullYear(), today.getMonth(), today.getDate(), hours || 0, minutes || 0);

            return {
                kind: GridCellKind.Custom,
                allowOverlay: true,
                copyData: r.time,
                data: {
                    kind: "date-picker-cell",
                    date: timeDate,
                    displayDate: r.time,
                    format: "time"
                }
            };
        }

        if (colId === "guestCount") {
            return {
                kind: GridCellKind.Number,
                data: r.guestCount,
                displayData: r.guestCount.toString(),
                allowOverlay: true,
            };
        }

        if (colId === "menu1Qty") {
            const qty = r.menus[0]?.quantity;
            return {
                kind: GridCellKind.Number,
                data: qty || 0,
                displayData: qty ? qty.toString() : "—",
                allowOverlay: false,
                readonly: true
            };
        }

        if (colId === "menu1Name") {
            return {
                kind: GridCellKind.Text,
                data: r.menus[0]?.name || "—",
                displayData: r.menus[0]?.name || "—",
                allowOverlay: false,
                readonly: true
            };
        }

        if (colId === "formattedBudget") {
            return {
                kind: GridCellKind.Text,
                data: r.budget ? `¥${r.budget.toLocaleString()}` : "—",
                displayData: r.budget ? `¥${r.budget.toLocaleString()}` : "—",
                allowOverlay: false,
                readonly: true
            };
        }

        if (colId === "actions") {
            return {
                kind: GridCellKind.Text,
                data: "⋮",
                displayData: "⋮",
                allowOverlay: false,
                readonly: true,
                contentAlign: "center"
            };
        }


        // Default Text
        const val = (r as any)[colId];
        return {
            kind: GridCellKind.Text,
            data: val !== undefined && val !== null ? String(val) : "",
            displayData: val !== undefined && val !== null ? String(val) : "",
            allowOverlay: true,
        };
    }, [filteredRows, columns]);

    // Handle Editing
    const onCellEdited = React.useCallback((cell: Item, newValue: EditableGridCell) => {
        const [col, row] = cell;
        const r = filteredRows[row];
        const colId = columns[col].id;

        if (newValue.kind === GridCellKind.Boolean && colId === "isConfirmed") {
            onUpdate(r.id, "isConfirmed", newValue.data ?? false);
        }
        else if (newValue.kind === GridCellKind.Text) {
            onUpdate(r.id, colId, newValue.data ?? "");
        }
        else if (newValue.kind === GridCellKind.Number && colId === "guestCount") {
            onUpdate(r.id, colId, newValue.data ?? 0);
        }
        else if (newValue.kind === GridCellKind.Custom) {
            // Handle Dropdown and DatePicker
            const customData = newValue.data as any; // Cast to loose type to access properties

            if (customData.kind === "dropdown-cell") {
                onUpdate(r.id, colId, customData.value ?? "");
            }
            if (customData.kind === "date-picker-cell") {
                const dateObj = customData.date as Date;
                if (colId === "date") {
                    // Format generic date "YYYY-MM-DD"
                    const y = dateObj.getFullYear();
                    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
                    const d = String(dateObj.getDate()).padStart(2, '0');
                    onUpdate(r.id, "date", `${y}-${m}-${d}`);
                }
                if (colId === "time") {
                    // Format time "HH:mm"
                    const h = String(dateObj.getHours()).padStart(2, '0');
                    const m = String(dateObj.getMinutes()).padStart(2, '0');
                    onUpdate(r.id, "time", `${h}:${m}`);
                }
            }
        }
    }, [filteredRows, columns, onUpdate]);

    // Handle Clicks
    const onCellClicked = React.useCallback((cell: Item) => {
        const [col, row] = cell;
        const colId = columns[col].id;
        if (colId === "actions") {
            onOpenKarte(filteredRows[row]);
        }
    }, [filteredRows, columns, onOpenKarte]);

    // Handle Copy
    const getCellsForSelection = React.useCallback((rect: Rectangle): readonly (readonly GridCell[])[] => {
        const result: GridCell[][] = [];
        for (let r = rect.y; r < rect.y + rect.height; r++) {
            const rowCells: GridCell[] = [];
            for (let c = rect.x; c < rect.x + rect.width; c++) {
                rowCells.push(getCellContent([c, r]));
            }
            result.push(rowCells);
        }
        return result;
    }, [getCellContent]);

    const handleKarteClick = () => {
        // Check if a specific cell is selected
        if (selection?.current?.cell) {
            const [_, row] = selection.current.cell;
            if (row >= 0 && row < filteredRows.length) {
                onOpenKarte(filteredRows[row]);
                return;
            }
        }

        // Check if a row is selected (clicked on row header)
        if (selection?.rows) {
            const row = selection.rows.first();
            if (row !== undefined && row >= 0 && row < filteredRows.length) {
                onOpenKarte(filteredRows[row]);
                return;
            }
        }

        // Default to new reservation if nothing selected
        onOpenKarte(createEmptyReservation());
    };

    return (
        <div className="w-full h-full flex flex-col gap-4">
            <div className="flex justify-between items-center gap-4">
                <div className="flex items-center gap-2 flex-1">
                    <div className="relative max-w-sm flex-1">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="団体名・会社名で検索..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-8"
                        />
                    </div>

                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-[140px]">
                            <SelectValue placeholder="ステータス" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">全て (Status)</SelectItem>
                            <SelectItem value="新規お問い合わせ">お問い合わせ</SelectItem>
                            <SelectItem value="予約">予約 (RSV)</SelectItem>
                            <SelectItem value="キャンセル">キャンセル</SelectItem>
                            <SelectItem value="完了">完了</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={roomFilter} onValueChange={setRoomFilter}>
                        <SelectTrigger className="w-[140px]">
                            <SelectValue placeholder="部屋" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">全て (部屋)</SelectItem>
                            {roomOptions.map(room => (
                                <SelectItem key={room} value={room}>{room}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => { }}>
                        <RefreshCcw className="mr-2 h-4 w-4" />
                        更新
                    </Button>
                    <Button variant="default" size="sm" onClick={handleKarteClick}>
                        <FileText className="mr-2 h-4 w-4" />
                        予約カルテ
                    </Button>
                </div>
            </div>

            <div className="flex-1 w-full border rounded-md overflow-hidden relative">
                <DataEditor
                    getCellContent={getCellContent}
                    columns={columns}
                    rows={filteredRows.length}
                    headerHeight={40}
                    onHeaderClicked={onHeaderClicked}
                    onCellEdited={onCellEdited}
                    onCellClicked={onCellClicked}
                    smoothScrollX
                    smoothScrollY
                    getCellsForSelection={getCellsForSelection}
                    rowMarkers="number"
                    customRenderers={customRenderers}
                    gridSelection={selection}
                    onGridSelectionChange={setSelection}
                />
            </div>
            <div className="text-xs text-muted-foreground">
                * Actions列 (⋮) をクリックすると詳細カルテが開きます。
                * セルをダブルクリックして編集できます。
            </div>
        </div>
    );
}
