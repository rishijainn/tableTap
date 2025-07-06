
import { useState, useEffect } from "react";
import { Download, QrCode, Copy, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import QRCodeLib from "qrcode";

interface QRCodeManagerProps {
  selectedHotel: string | null;
}

export const QRCodeManager = ({ selectedHotel }: QRCodeManagerProps) => {
  const [tableCount, setTableCount] = useState(10);
  const [qrCodes, setQrCodes] = useState<Array<{ table: number; url: string; qrCode: string }>>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (selectedHotel) {
      generateQRCodes();
    }
  }, [selectedHotel, tableCount]);

  const generateQRCodes = async () => {
    if (!selectedHotel) return;
    
    setLoading(true);
    const baseUrl = window.location.origin;
    const codes = [];

    for (let i = 1; i <= tableCount; i++) {
      const url = `${baseUrl}/menu/${selectedHotel}/${i}`;
      try {
        const qrCode = await QRCodeLib.toDataURL(url, {
          width: 256,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });
        codes.push({ table: i, url, qrCode });
      } catch (error) {
        console.error(`Failed to generate QR code for table ${i}:`, error);
      }
    }

    setQrCodes(codes);
    setLoading(false);
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "URL copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy URL",
        variant: "destructive",
      });
    }
  };

  const downloadQRCode = (qrCode: string, table: number) => {
    const link = document.createElement('a');
    link.href = qrCode;
    link.download = `table-${table}-qr-code.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAllQRCodes = async () => {
    if (qrCodes.length === 0) return;

    // Create a zip file would be ideal, but for simplicity, we'll download them one by one
    for (const code of qrCodes) {
      setTimeout(() => downloadQRCode(code.qrCode, code.table), code.table * 100);
    }
    
    toast({
      title: "Download Started",
      description: "All QR codes are being downloaded",
    });
  };

  if (!selectedHotel) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Please select a hotel first</p>
        <p className="text-gray-400">Choose a hotel from the Hotels tab to generate QR codes</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">QR Code Generator</h1>
          <p className="text-gray-600">Generate QR codes for each table</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Label htmlFor="tableCount">Number of Tables:</Label>
            <Input
              id="tableCount"
              type="number"
              min="1"
              max="100"
              value={tableCount}
              onChange={(e) => setTableCount(parseInt(e.target.value) || 1)}
              className="w-20"
            />
          </div>
          
          <Button onClick={downloadAllQRCodes} disabled={loading || qrCodes.length === 0}>
            <Download className="h-4 w-4 mr-2" />
            Download All
          </Button>
        </div>
      </div>

      {loading && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Generating QR codes...</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {qrCodes.map((code) => (
          <Card key={code.table} className="hover:shadow-lg transition-shadow">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-lg">Table {code.table}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-center">
                <img 
                  src={code.qrCode} 
                  alt={`QR Code for Table ${code.table}`}
                  className="w-48 h-48 border rounded-lg"
                />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Input
                    value={code.url}
                    readOnly
                    className="text-xs"
                  />
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => copyToClipboard(code.url)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => window.open(code.url, '_blank')}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
                
                <Button
                  onClick={() => downloadQRCode(code.qrCode, code.table)}
                  className="w-full"
                  size="sm"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {qrCodes.length === 0 && !loading && (
        <div className="text-center py-12">
          <QrCode className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No QR codes generated</p>
          <p className="text-gray-400">Set the number of tables and QR codes will be generated automatically</p>
        </div>
      )}
    </div>
  );
};
