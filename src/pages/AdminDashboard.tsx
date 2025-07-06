
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { Session } from "@supabase/supabase-js";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { HotelsManager } from "@/components/admin/HotelsManager";
import { MenusManager } from "@/components/admin/MenusManager";
import { OrdersManager } from "@/components/admin/OrdersManager";
import { QRCodeManager } from "@/components/admin/QRCodeManager";
import { Analytics } from "@/components/admin/Analytics";

const AdminDashboard = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [activeTab, setActiveTab] = useState("hotels");
  const [selectedHotel, setSelectedHotel] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        if (!session) {
          navigate("/");
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (!session) {
        navigate("/");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  if (!session) {
    return null;
  }

  const renderContent = () => {
    switch (activeTab) {
      case "hotels":
        return <HotelsManager onHotelSelect={setSelectedHotel} />;
      case "menus":
        return <MenusManager selectedHotel={selectedHotel} />;
      case "orders":
        return <OrdersManager selectedHotel={selectedHotel} />;
      case "qr-codes":
        return <QRCodeManager selectedHotel={selectedHotel} />;
      case "analytics":
        return <Analytics selectedHotel={selectedHotel} />;
      default:
        return <HotelsManager onHotelSelect={setSelectedHotel} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <AdminSidebar 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        selectedHotel={selectedHotel}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
