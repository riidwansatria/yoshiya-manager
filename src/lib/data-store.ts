import { Reservation, createEmptyReservation } from "./types";
import seedData from "@/data/seed-data.json";

// In-memory data store (replace with database in production)
let reservations: Reservation[] = seedData as Reservation[];

// Get all reservations
export function getAllReservations(): Reservation[] {
    return [...reservations];
}

// Get reservation by ID
export function getReservationById(id: string): Reservation | undefined {
    return reservations.find((r) => r.id === id);
}

// Get reservation by row index (1-based, starts from row 3 to match spreadsheet)
export function getReservationByRowIndex(rowIndex: number): Reservation | undefined {
    const arrayIndex = rowIndex - 3; // Row 3 = index 0
    if (arrayIndex >= 0 && arrayIndex < reservations.length) {
        return reservations[arrayIndex];
    }
    return undefined;
}

// Create new reservation
export function createReservation(data: Partial<Reservation>): Reservation {
    const newReservation = {
        ...createEmptyReservation(),
        ...data,
        id: generateNextId(),
        timestamp: new Date().toISOString(),
    };
    reservations.push(newReservation);
    return newReservation;
}

// Update reservation
export function updateReservation(
    id: string,
    updates: Partial<Reservation>
): Reservation | null {
    const index = reservations.findIndex((r) => r.id === id);
    if (index === -1) return null;

    reservations[index] = { ...reservations[index], ...updates };
    return reservations[index];
}

// Delete reservation
export function deleteReservation(id: string): boolean {
    const index = reservations.findIndex((r) => r.id === id);
    if (index === -1) return false;

    reservations.splice(index, 1);
    return true;
}

// Search reservations
export function searchReservations(
    searchTerm: string,
    searchType: "group" | "company" | "date"
): Array<{ rowIndex: number; reservation: Reservation }> {
    const normalizedTerm = searchTerm.toLowerCase();

    return reservations
        .map((reservation, index) => ({
            rowIndex: index + 3, // Convert to spreadsheet row number
            reservation,
        }))
        .filter(({ reservation }) => {
            switch (searchType) {
                case "group":
                    return reservation.groupName.toLowerCase().includes(normalizedTerm);
                case "company":
                    return reservation.companyName.toLowerCase().includes(normalizedTerm);
                case "date":
                    return reservation.date.includes(searchTerm);
                default:
                    return false;
            }
        })
        .sort((a, b) => {
            // Sort by date, newest first
            return b.reservation.date.localeCompare(a.reservation.date);
        });
}

// Get reservations for a specific date (for daily report)
export function getReservationsByDate(date: string): Reservation[] {
    return reservations.filter(
        (r) => r.date === date && r.status === "予約" // Only confirmed reservations
    );
}

// Generate next ID in YYYYMMDDNN format
function generateNextId(): string {
    const today = new Date();
    const dateStr = today.toISOString().split("T")[0].replace(/-/g, "");

    // Count existing reservations for today
    const todayReservations = reservations.filter((r) =>
        r.id.startsWith(dateStr)
    );
    const nextNumber = (todayReservations.length + 1).toString().padStart(2, "0");

    return `${dateStr}${nextNumber}`;
}

// Reset to seed data (for testing)
export function resetToSeedData(): void {
    reservations = [...(seedData as Reservation[])];
}
