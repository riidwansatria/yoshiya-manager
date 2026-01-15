"use client";

import * as React from "react";
import { Toaster, toast } from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/header/site-header";
import { DataTable } from "@/components/spreadsheet/data-table";
import { ReservationCardSheet } from "@/components/reservation-card/reservation-card-sheet";
import { SearchSidebar } from "@/components/search-sidebar/search-sidebar";
import { Reservation } from "@/lib/types";
import seedData from "@/data/seed-data.json";

export default function Home() {
  const [reservations, setReservations] = React.useState<Reservation[]>(
    seedData as Reservation[]
  );
  const [selectedReservation, setSelectedReservation] = React.useState<Reservation | null>(null);
  const [isKarteOpen, setIsKarteOpen] = React.useState(false);
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);

  // Handle cell updates from the data table
  const handleUpdate = (id: string, field: string, value: string | number | boolean) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
    toast.success("更新しました", { duration: 1500 });
  };

  // Open the reservation card sheet
  const handleOpenKarte = (reservation: Reservation) => {
    setSelectedReservation(reservation);
    setIsKarteOpen(true);
  };

  // Save reservation from the card sheet
  const handleSaveReservation = (updated: Reservation) => {
    setReservations((prev) =>
      prev.map((r) => (r.id === updated.id ? updated : r))
    );
    toast.success("カルテを保存しました", { duration: 2000 });
  };

  // Search function for the sidebar
  const handleSearch = (term: string, type: "group" | "company" | "date") => {
    const normalizedTerm = term.toLowerCase();

    return reservations
      .map((reservation, index) => ({
        rowIndex: index + 3,
        reservation: {
          id: reservation.id,
          groupName: reservation.groupName,
          companyName: reservation.companyName,
          date: reservation.date,
        },
      }))
      .filter(({ reservation }) => {
        switch (type) {
          case "group":
            return reservation.groupName.toLowerCase().includes(normalizedTerm);
          case "company":
            return reservation.companyName.toLowerCase().includes(normalizedTerm);
          case "date":
            return reservation.date.includes(term);
          default:
            return false;
        }
      })
      .sort((a, b) => b.reservation.date.localeCompare(a.reservation.date));
  };

  // Open a specific row from search
  const handleEditRow = (rowIndex: number) => {
    const arrayIndex = rowIndex - 3;
    if (arrayIndex >= 0 && arrayIndex < reservations.length) {
      const reservation = reservations[arrayIndex];
      setSelectedReservation(reservation);
      setIsKarteOpen(true);
      setIsSearchOpen(false);
    } else {
      toast.error("指定された行が見つかりません");
    }
  };

  return (
    <main className="h-screen bg-background flex flex-col overflow-hidden">
      <Toaster position="top-right" />

      {/* Header */}
      <SiteHeader reservationCount={reservations.length} />

      {/* Main Content */}
      <div className="flex-1 container mx-auto px-4 py-6 flex flex-col overflow-hidden">
        <DataTable
          data={reservations}
          onUpdate={handleUpdate}
          onOpenKarte={handleOpenKarte}
          onOpenSearch={() => setIsSearchOpen(true)}
        />
      </div>

      {/* Reservation Card Sheet */}
      <ReservationCardSheet
        reservation={selectedReservation}
        open={isKarteOpen}
        onOpenChange={setIsKarteOpen}
        onSave={handleSaveReservation}
      />

      {/* Search Sidebar */}
      <SearchSidebar
        open={isSearchOpen}
        onOpenChange={setIsSearchOpen}
        onSearch={handleSearch}
        onEditRow={handleEditRow}
      />
    </main>
  );
}
