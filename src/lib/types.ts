// Reservation status types matching the AppScript ステータス
export type ReservationStatus = "新規お問い合わせ" | "予約" | "キャンセル" | "完了";

// Menu item structure (6 menu slots available)
export interface MenuItem {
  name: string;
  quantity: number;
  note: string;
}

// Main reservation interface matching Google Sheet columns
export interface Reservation {
  id: string; // Increment ID (YYYYMMDDNN format)
  timestamp: string; // タイムスタンプ
  isConfirmed: boolean; // 確認
  status: ReservationStatus; // ステータス
  
  // Core reservation info
  date: string; // 予約日 (YYYY-MM-DD)
  time: string; // 予約時間 (HH:mm)
  room: string; // 部屋
  
  // Customer info
  groupName: string; // 団体名（お客様名）
  companyName: string; // 法人名（旅行会社名）
  guestCount: number; // お客様人数
  tourGuideCount: number; // 添乗員人数
  
  // Contact info
  contactName: string; // 担当者名
  phone: string; // 電話番号
  email: string; // メールアドレス
  postalCode: string; // 郵便番号
  address: string; // 住所
  
  // Menu items (up to 6)
  menus: MenuItem[];
  
  // Pricing
  unitPrice: number; // 単価１
  budget: number; // ご予算
  
  // Notes
  requests: string; // ご要望欄(注意事項等）
}

// Column definition for Japanese headers
export const COLUMN_HEADERS: Record<keyof Omit<Reservation, "menus"> | string, string> = {
  id: "Increment",
  timestamp: "タイムスタンプ",
  isConfirmed: "確認",
  status: "ステータス",
  date: "予約日",
  time: "予約時間",
  room: "部屋",
  groupName: "団体名（お客様名）",
  companyName: "法人名（旅行会社名）",
  guestCount: "お客様人数",
  tourGuideCount: "添乗員人数",
  contactName: "担当者名",
  phone: "電話番号",
  email: "メールアドレス",
  postalCode: "郵便番号",
  address: "住所",
  menu1: "お料理名１",
  menuQty1: "料理１の数量",
  menuNote1: "料理備考１",
  menu2: "お料理名２",
  menuQty2: "料理２の数量",
  menuNote2: "料理備考２",
  menu3: "お料理名３",
  menuQty3: "料理３の数量",
  menuNote3: "料理備考３",
  menu4: "お料理名４",
  menuQty4: "料理４の数量",
  menuNote4: "料理備考４",
  menu5: "お料理名５",
  menuQty5: "料理５の数量",
  menuNote5: "料理備考５",
  menu6: "お料理名６",
  menuQty6: "料理６の数量",
  menuNote6: "料理備考６",
  unitPrice: "単価１",
  budget: "ご予算",
  requests: "ご要望欄(注意事項等）",
};

// Status color mapping for badges
export const STATUS_COLORS: Record<ReservationStatus, string> = {
  "新規お問い合わせ": "bg-yellow-500",
  "予約": "bg-green-500",
  "キャンセル": "bg-red-500",
  "完了": "bg-gray-500",
};

// Room options
export const ROOM_OPTIONS = [
  "大広間",
  "個室A",
  "個室B",
  "テラス席",
  "カウンター",
];

// Helper to create empty reservation
export function createEmptyReservation(): Reservation {
  const now = new Date();
  const dateStr = now.toISOString().split("T")[0];
  const todayStr = dateStr.replace(/-/g, "");
  
  return {
    id: `${todayStr}01`,
    timestamp: now.toISOString(),
    isConfirmed: false,
    status: "新規お問い合わせ",
    date: dateStr,
    time: "12:00",
    room: "",
    groupName: "",
    companyName: "",
    guestCount: 0,
    tourGuideCount: 0,
    contactName: "",
    phone: "",
    email: "",
    postalCode: "",
    address: "",
    menus: [
      { name: "", quantity: 0, note: "" },
      { name: "", quantity: 0, note: "" },
      { name: "", quantity: 0, note: "" },
      { name: "", quantity: 0, note: "" },
      { name: "", quantity: 0, note: "" },
      { name: "", quantity: 0, note: "" },
    ],
    unitPrice: 0,
    budget: 0,
    requests: "",
  };
}
