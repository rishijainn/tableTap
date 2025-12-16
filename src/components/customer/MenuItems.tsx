
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface MenuItem {
  id: string;
  name: string;
  price: number;
  description: string;
}

interface MenuItemsProps {
  items: MenuItem[];
  onAddToCart: (item: MenuItem) => void;
}

export const MenuItems = ({ items, onAddToCart }: MenuItemsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {items.map((item) => (
        <Card key={item.id} className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg">{item.name}</CardTitle>
                <CardDescription className="mt-2">{item.description}</CardDescription>
              </div>
              <div className="text-xl font-bold text-green-600 ml-4">
                ₹{item.price.toFixed(2)}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => onAddToCart(item)}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add to Cart
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
