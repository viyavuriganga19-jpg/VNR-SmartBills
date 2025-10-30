import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { storage } from "@/lib/storage";
import { COMPANY_INFO } from "@/lib/hostels";
import { Entry, VenkataripuramEntry, StarHotelEntry } from "@/types";
import { format } from "date-fns";
import { ArrowLeft, Download, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";

const Receipt = () => {
  const { entryId } = useParams<{ entryId: string }>();
  const navigate = useNavigate();
  const [entry, setEntry] = useState<Entry | null>(null);
  const [hostelName, setHostelName] = useState("");

  useEffect(() => {
    if (!entryId) {
      navigate('/');
      return;
    }
    
    const allEntries = storage.getEntries();
    const foundEntry = allEntries.find(e => e.id === entryId);
    
    if (!foundEntry) {
      toast.error('Entry not found');
      navigate('/');
      return;
    }
    
    setEntry(foundEntry);
    
    const hostel = storage.getHostels().find(h => h.id === foundEntry.hostelId);
    setHostelName(hostel?.name || 'Unknown Hostel');
  }, [entryId, navigate]);

  if (!entry) return null;

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this entry?')) {
      storage.deleteEntry(entry.id);
      toast.success('Entry deleted successfully');
      navigate('/');
    }
  };

  const handleShare = () => {
    const text = generateReceiptText();
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
  };

  const generateReceiptText = () => {
    let text = `*${COMPANY_INFO.brandHeading}*\n`;
    text += `📞 ${COMPANY_INFO.contact}\n`;
    text += `📍 ${COMPANY_INFO.address}\n`;
    text += `\n${'='.repeat(30)}\n\n`;
    text += `*Hostel:* ${hostelName}\n`;
    text += `*Date:* ${format(new Date(entry.date), 'dd MMM yyyy')}\n`;
    text += `*Time:* ${entry.time}\n`;
    text += `\n${'='.repeat(30)}\n\n`;
    
    if (entry.type === 'VENKATADRIPURAM') {
      const vEntry = entry as VenkataripuramEntry;
      text += `Total Amount: ₹${vEntry.totalAmount.toFixed(2)}\n`;
      text += `Total KGs: ${vEntry.totalKgs} kg\n`;
      text += `Less KGs: ${vEntry.lessKgs} kg\n`;
      text += `Less Amount: ₹${vEntry.lessAmount.toFixed(2)}\n`;
      text += `\n*Final Payable: ₹${vEntry.finalAmount.toFixed(2)}*\n`;
    } else if (entry.type === 'STAR_HOTEL') {
      const sEntry = entry as StarHotelEntry;
      text += `Today's Amount: ₹${sEntry.totalAmount.toFixed(2)}\n`;
      if (sEntry.previousDue > 0) {
        text += `Previous Due: ₹${sEntry.previousDue.toFixed(2)}\n`;
      }
      text += `Status: ${sEntry.status}\n`;
      text += `\n*Final Balance: ₹${sEntry.finalBalance.toFixed(2)}*\n`;
    } else {
      text += `*Total Amount: ₹${entry.totalAmount.toFixed(2)}*\n`;
    }
    
    text += `\n${'='.repeat(30)}\n`;
    text += `\nThank you for your business!`;
    
    return text;
  };

  const renderReceiptDetails = () => {
    if (entry.type === 'VENKATADRIPURAM') {
      const vEntry = entry as VenkataripuramEntry;
      return (
        <>
          <div className="flex justify-between py-2 border-b">
            <span className="text-muted-foreground">Total Amount</span>
            <span className="font-semibold">₹{vEntry.totalAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-muted-foreground">Total KGs</span>
            <span className="font-semibold">{vEntry.totalKgs} kg</span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-muted-foreground">Less KGs</span>
            <span className="font-semibold text-destructive">{vEntry.lessKgs} kg</span>
          </div>
          <div className="flex justify-between py-2 border-b">
            <span className="text-muted-foreground">Less Amount</span>
            <span className="font-semibold text-destructive">- ₹{vEntry.lessAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-3 border-t-2 mt-2">
            <span className="text-lg font-bold">Final Payable</span>
            <span className="text-lg font-bold text-primary">₹{vEntry.finalAmount.toFixed(2)}</span>
          </div>
        </>
      );
    } else if (entry.type === 'STAR_HOTEL') {
      const sEntry = entry as StarHotelEntry;
      return (
        <>
          <div className="flex justify-between py-2 border-b">
            <span className="text-muted-foreground">Today's Amount</span>
            <span className="font-semibold">₹{sEntry.totalAmount.toFixed(2)}</span>
          </div>
          {sEntry.previousDue > 0 && (
            <div className="flex justify-between py-2 border-b">
              <span className="text-muted-foreground">Previous Due</span>
              <span className="font-semibold text-warning">₹{sEntry.previousDue.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between py-2 border-b">
            <span className="text-muted-foreground">Status</span>
            <span className={`font-semibold ${sEntry.status === 'PAID' ? 'text-success' : 'text-warning'}`}>
              {sEntry.status}
            </span>
          </div>
          <div className="flex justify-between py-3 border-t-2 mt-2">
            <span className="text-lg font-bold">Final Balance</span>
            <span className="text-lg font-bold text-primary">₹{sEntry.finalBalance.toFixed(2)}</span>
          </div>
        </>
      );
    } else {
      return (
        <div className="flex justify-between py-3 border-t-2">
          <span className="text-lg font-bold">Total Amount</span>
          <span className="text-lg font-bold text-primary">₹{entry.totalAmount.toFixed(2)}</span>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b">
        <div className="container mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <Card className="overflow-hidden">
          <CardContent className="p-8">
            {/* Header */}
            <div className="text-center mb-6 pb-6 border-b-2">
              <h1 className="text-3xl font-bold text-primary mb-2">{COMPANY_INFO.brandHeading}</h1>
              <p className="text-sm text-muted-foreground">{COMPANY_INFO.contact}</p>
              <p className="text-sm text-muted-foreground">{COMPANY_INFO.address}</p>
            </div>

            {/* Receipt Info */}
            <div className="mb-6 space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Hostel</span>
                <span className="font-semibold">{hostelName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date</span>
                <span className="font-semibold">{format(new Date(entry.date), 'dd MMM yyyy')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Time</span>
                <span className="font-semibold">{entry.time}</span>
              </div>
            </div>

            {/* Details */}
            <div className="mb-6">
              {renderReceiptDetails()}
            </div>

            {/* Footer */}
            <div className="text-center pt-6 border-t">
              <p className="text-sm text-muted-foreground">Thank you for your business!</p>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-6">
          <Button variant="outline" className="flex-1" onClick={handleShare}>
            <Share2 className="mr-2 h-4 w-4" />
            Share on WhatsApp
          </Button>
          <Button variant="outline" className="flex-1">
            <Download className="mr-2 h-4 w-4" />
            Download PDF
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </main>
    </div>
  );
};

export default Receipt;
