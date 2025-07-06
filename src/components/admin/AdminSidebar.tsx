
import { Hotel, Menu, ShoppingBag, QrCode, BarChart3, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface AdminSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  selectedHotel: string | null;
}

export const AdminSidebar = ({ activeTab, onTabChange, selectedHotel }: AdminSidebarProps) => {
  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const menuItems = [
    { id: "hotels", label: "Hotels", icon: Hotel },
    { id: "menus", label: "Menus", icon: Menu, disabled: !selectedHotel },
    { id: "orders", label: "Orders", icon: ShoppingBag, disabled: !selectedHotel },
    { id: "qr-codes", label: "QR Codes", icon: QrCode, disabled: !selectedHotel },
    { id: "analytics", label: "Analytics", icon: BarChart3, disabled: !selectedHotel },
  ];

  return (
    <div className="w-64 bg-white shadow-lg flex flex-col">
      <div className="p-6 border-b">
        <h1 className="text-xl font-bold text-gray-900">Hotel Admin</h1>
        {selectedHotel && (
          <p className="text-sm text-gray-500 mt-1">Managing Hotel</p>
        )}
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  onClick={() => !item.disabled && onTabChange(item.id)}
                  className={cn(
                    "w-full flex items-center px-4 py-3 text-left rounded-lg transition-colors",
                    activeTab === item.id
                      ? "bg-blue-100 text-blue-700"
                      : item.disabled
                      ? "text-gray-400 cursor-not-allowed"
                      : "text-gray-700 hover:bg-gray-100"
                  )}
                  disabled={item.disabled}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      
      <div className="p-4 border-t">
        <Button
          onClick={handleLogout}
          variant="outline"
          className="w-full"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
};
