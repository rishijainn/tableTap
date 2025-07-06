
import { useState, useEffect } from "react";
import { Plus, MapPin, Edit2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Hotel {
  id: string;
  name: string;
  location: string;
  created_at: string;
}

interface HotelsManagerProps {
  onHotelSelect: (hotelId: string) => void;
}

export const HotelsManager = ({ onHotelSelect }: HotelsManagerProps) => {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [formData, setFormData] = useState({ name: "", location: "" });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchHotels();
  }, []);

  const fetchHotels = async () => {
    const { data, error } = await supabase
      .from("hotels")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to fetch hotels",
        variant: "destructive",
      });
      return;
    }

    setHotels(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (selectedHotel) {
      // Update existing hotel
      const { error } = await supabase
        .from("hotels")
        .update(formData)
        .eq("id", selectedHotel.id);

      if (error) {
        toast({
          title: "Error",
          description: "Failed to update hotel",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: "Hotel updated successfully",
        });
        fetchHotels();
        handleCloseDialog();
      }
    } else {
      // Create new hotel
      const { error } = await supabase
        .from("hotels")
        .insert([formData]);

      if (error) {
        toast({
          title: "Error",
          description: "Failed to create hotel",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: "Hotel created successfully",
        });
        fetchHotels();
        handleCloseDialog();
      }
    }

    setLoading(false);
  };

  const handleDelete = async (hotelId: string) => {
    if (!confirm("Are you sure you want to delete this hotel?")) return;

    const { error } = await supabase
      .from("hotels")
      .delete()
      .eq("id", hotelId);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete hotel",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Hotel deleted successfully",
      });
      fetchHotels();
    }
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedHotel(null);
    setFormData({ name: "", location: "" });
  };

  const handleEdit = (hotel: Hotel) => {
    setSelectedHotel(hotel);
    setFormData({ name: hotel.name, location: hotel.location });
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Hotels</h1>
          <p className="text-gray-600">Manage your hotel locations</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Hotel
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {selectedHotel ? "Edit Hotel" : "Add New Hotel"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Hotel Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Saving..." : selectedHotel ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {hotels.map((hotel) => (
          <Card key={hotel.id} className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{hotel.name}</CardTitle>
                <div className="flex space-x-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleEdit(hotel)}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(hotel.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <CardDescription className="flex items-center">
                <MapPin className="h-4 w-4 mr-1" />
                {hotel.location}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                className="w-full"
                onClick={() => onHotelSelect(hotel.id)}
              >
                Manage This Hotel
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {hotels.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No hotels found</p>
          <p className="text-gray-400">Create your first hotel to get started</p>
        </div>
      )}
    </div>
  );
};
