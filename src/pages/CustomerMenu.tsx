
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { CustomerMenuHeader } from "@/components/customer/CustomerMenuHeader";
import { MenuCategories } from "@/components/customer/MenuCategories";
import { MenuItems } from "@/components/customer/MenuItems";
import { Cart } from "@/components/customer/Cart";
import { OrderConfirmation } from "@/components/customer/OrderConfirmation";
import { useToast } from "@/hooks/use-toast";

interface Hotel {
  id: string;
  name: string;
  location: string;
}

interface MenuItem {
  id: string;
  category: string;
  name: string;
  price: number;
  description: string;
  available: boolean;
}

interface CartItem extends MenuItem {
  quantity: number;
}

const CustomerMenu = () => {
  const { hotelId, tableNumber } = useParams();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrderPlaced, setIsOrderPlaced] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (hotelId) {
      fetchHotelData();
      fetchMenuItems();
    }
  }, [hotelId]);

  const fetchHotelData = async () => {
    const { data, error } = await supabase
      .from("hotels")
      .select("*")
      .eq("id", hotelId)
      .single();

    if (error) {
      toast({
        title: "Error",
        description: "Hotel not found",
        variant: "destructive",
      });
      return;
    }

    setHotel(data);
  };

  const fetchMenuItems = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("menus")
      .select("*")
      .eq("hotel_id", hotelId)
      .eq("available", true)
      .order("category", { ascending: true });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load menu",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    setMenuItems(data || []);
    const uniqueCategories = [...new Set(data?.map(item => item.category) || [])];
    setCategories(uniqueCategories);
    if (uniqueCategories.length > 0) {
      setSelectedCategory(uniqueCategories[0]);
    }
    setLoading(false);
  };

  const addToCart = (item: MenuItem) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem.id === item.id);
      if (existingItem) {
        return prevCart.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      }
      return [...prevCart, { ...item, quantity: 1 }];
    });
    
    toast({
      title: "Added to cart",
      description: `${item.name} has been added to your cart`,
    });
  };

  const updateCartQuantity = (itemId: string, quantity: number) => {
    if (quantity === 0) {
      setCart(prevCart => prevCart.filter(item => item.id !== itemId));
    } else {
      setCart(prevCart =>
        prevCart.map(item =>
          item.id === itemId ? { ...item, quantity } : item
        )
      );
    }
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const placeOrder = async () => {
    if (cart.length === 0) return;

    const orderData = {
      hotel_id: hotelId,
      table_number: parseInt(tableNumber || "1"),
      items: cart.map(item => ({
        item_id: item.id,
        name: item.name,
        quantity: item.quantity,
        price: item.price
      })),
      total_price: getTotalPrice(),
      status: "pending" as const
    };

    const { error } = await supabase
      .from("orders")
      .insert([orderData]);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to place order",
        variant: "destructive",
      });
      return;
    }

    setIsOrderPlaced(true);
    setCart([]);
    setIsCartOpen(false);
    
    toast({
      title: "Order placed!",
      description: "Your order has been sent to the kitchen",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading menu...</p>
        </div>
      </div>
    );
  }

  if (isOrderPlaced) {
    return <OrderConfirmation hotelName={hotel?.name || ""} tableNumber={tableNumber || ""} />;
  }

  const filteredItems = menuItems.filter(item => item.category === selectedCategory);

  return (
    <div className="min-h-screen bg-gray-50">
      <CustomerMenuHeader 
        hotelName={hotel?.name || ""}
        tableNumber={tableNumber || ""}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        onCartClick={() => setIsCartOpen(true)}
      />
      
      <div className="container mx-auto px-4 py-6">
        <MenuCategories
          categories={categories}
          selectedCategory={selectedCategory}
          onCategorySelect={setSelectedCategory}
        />
        
        <MenuItems
          items={filteredItems}
          onAddToCart={addToCart}
        />
      </div>

      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={updateCartQuantity}
        totalPrice={getTotalPrice()}
        onPlaceOrder={placeOrder}
      />
    </div>
  );
};

export default CustomerMenu;
