
-- Create hotels table
CREATE TABLE public.hotels (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create menus table
CREATE TABLE public.menus (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  hotel_id UUID REFERENCES public.hotels(id) ON DELETE CASCADE NOT NULL,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  description TEXT,
  available BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create orders table
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  hotel_id UUID REFERENCES public.hotels(id) ON DELETE CASCADE NOT NULL,
  table_number INTEGER NOT NULL,
  items JSONB NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'ready', 'served', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Create policies for hotels (admin access only)
CREATE POLICY "Authenticated users can manage hotels" 
  ON public.hotels 
  FOR ALL 
  TO authenticated 
  USING (true) 
  WITH CHECK (true);

-- Allow public read access to hotels (for customer menu)
CREATE POLICY "Public can view hotels" 
  ON public.hotels 
  FOR SELECT 
  TO anon 
  USING (true);

-- Create policies for menus
CREATE POLICY "Authenticated users can manage menus" 
  ON public.menus 
  FOR ALL 
  TO authenticated 
  USING (true) 
  WITH CHECK (true);

-- Allow public read access to available menu items
CREATE POLICY "Public can view available menu items" 
  ON public.menus 
  FOR SELECT 
  TO anon 
  USING (available = true);

-- Create policies for orders
CREATE POLICY "Authenticated users can manage orders" 
  ON public.orders 
  FOR ALL 
  TO authenticated 
  USING (true) 
  WITH CHECK (true);

-- Allow public insert for new orders (customers placing orders)
CREATE POLICY "Public can create orders" 
  ON public.orders 
  FOR INSERT 
  TO anon 
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX idx_menus_hotel_id ON public.menus(hotel_id);
CREATE INDEX idx_menus_category ON public.menus(category);
CREATE INDEX idx_menus_available ON public.menus(available);
CREATE INDEX idx_orders_hotel_id ON public.orders(hotel_id);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_created_at ON public.orders(created_at);

-- Enable realtime for orders table
ALTER TABLE public.orders REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;

-- Insert demo data
INSERT INTO public.hotels (name, location) VALUES 
  ('Grand Plaza Hotel', 'Downtown Business District'),
  ('Seaside Resort', 'Coastal Highway Mile 12');

-- Get the hotel IDs for menu items
DO $$
DECLARE
    grand_plaza_id UUID;
    seaside_id UUID;
BEGIN
    SELECT id INTO grand_plaza_id FROM public.hotels WHERE name = 'Grand Plaza Hotel';
    SELECT id INTO seaside_id FROM public.hotels WHERE name = 'Seaside Resort';
    
    -- Insert demo menu items for Grand Plaza Hotel
    INSERT INTO public.menus (hotel_id, category, name, price, description, available) VALUES 
      (grand_plaza_id, 'Starters', 'Caesar Salad', 12.99, 'Fresh romaine lettuce, parmesan cheese, croutons', true),
      (grand_plaza_id, 'Starters', 'Bruschetta', 9.99, 'Toasted bread with tomatoes, basil, and garlic', true),
      (grand_plaza_id, 'Mains', 'Grilled Salmon', 24.99, 'Atlantic salmon with herb butter and vegetables', true),
      (grand_plaza_id, 'Mains', 'Ribeye Steak', 32.99, '12oz ribeye with mashed potatoes and asparagus', true),
      (grand_plaza_id, 'Mains', 'Chicken Parmesan', 19.99, 'Breaded chicken breast with marinara and mozzarella', true),
      (grand_plaza_id, 'Drinks', 'Wine Selection', 8.99, 'House red or white wine', true),
      (grand_plaza_id, 'Drinks', 'Craft Beer', 6.99, 'Local brewery selection', true),
      (grand_plaza_id, 'Desserts', 'Chocolate Cake', 7.99, 'Rich chocolate cake with vanilla ice cream', true),
      
      -- Insert demo menu items for Seaside Resort
      (seaside_id, 'Starters', 'Shrimp Cocktail', 14.99, 'Fresh Gulf shrimp with cocktail sauce', true),
      (seaside_id, 'Starters', 'Calamari', 11.99, 'Crispy fried squid with marinara sauce', true),
      (seaside_id, 'Mains', 'Fish Tacos', 16.99, 'Three soft tacos with grilled fish and slaw', true),
      (seaside_id, 'Mains', 'Lobster Roll', 28.99, 'Fresh lobster meat on a toasted roll', true),
      (seaside_id, 'Mains', 'Surf and Turf', 39.99, 'Lobster tail and filet mignon', true),
      (seaside_id, 'Drinks', 'Tropical Cocktails', 12.99, 'Piña colada, mojito, or margarita', true),
      (seaside_id, 'Drinks', 'Fresh Juice', 4.99, 'Orange, pineapple, or cranberry', true),
      (seaside_id, 'Desserts', 'Key Lime Pie', 6.99, 'Traditional Florida key lime pie', true);
END $$;
