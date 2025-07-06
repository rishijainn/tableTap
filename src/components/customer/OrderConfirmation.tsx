
import { CheckCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface OrderConfirmationProps {
  hotelName: string;
  tableNumber: string;
}

export const OrderConfirmation = ({ hotelName, tableNumber }: OrderConfirmationProps) => {
  const handleNewOrder = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="space-y-4">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <CardTitle className="text-2xl">Order Placed Successfully!</CardTitle>
          <CardDescription>
            Your order has been sent to the kitchen at {hotelName}, Table {tableNumber}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-center space-x-2 text-blue-600">
            <Clock className="h-5 w-5" />
            <span>Estimated preparation time: 15-20 minutes</span>
          </div>
          
          <div className="space-y-3 text-sm text-gray-600">
            <p>✓ Order confirmed and sent to kitchen</p>
            <p>✓ Staff will prepare your items</p>
            <p>✓ Food will be served at your table</p>
          </div>
          
          <Button onClick={handleNewOrder} className="w-full">
            Place Another Order
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
