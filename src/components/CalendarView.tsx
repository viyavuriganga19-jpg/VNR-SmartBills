import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { CalendarDays } from "lucide-react";

interface CalendarViewProps {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  entriesData: { [key: string]: number }; // date -> entry count
}

export const CalendarView = ({ selectedDate, onSelectDate, entriesData }: CalendarViewProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-primary" />
          Select Date
        </CardTitle>
      </CardHeader>
      <CardContent className="flex justify-center">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(date) => date && onSelectDate(date)}
          className="rounded-md border pointer-events-auto"
          modifiers={{
            hasEntries: (date) => {
              const dateStr = format(date, 'yyyy-MM-dd');
              return (entriesData[dateStr] || 0) > 0;
            }
          }}
          modifiersStyles={{
            hasEntries: {
              fontWeight: 'bold',
              color: 'hsl(var(--primary))',
              textDecoration: 'underline'
            }
          }}
        />
      </CardContent>
    </Card>
  );
};
