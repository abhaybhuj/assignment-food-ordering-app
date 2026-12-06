export type DietaryTag = 'veg' | 'vegan' | 'gluten-free' | 'spicy' | 'chef-special';

export interface MenuCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface CustomizationOption {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  categoryId: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  reviewCount: number;
  prepTimeMins: number;
  calories: number;
  popular?: boolean;
  featured?: boolean;
  dietary: DietaryTag[];
  spiceLevels?: string[];
  addOns?: CustomizationOption[];
}

export interface RestaurantData {
  restaurant: {
    name: string;
    tagline: string;
    rating: number;
    reviewCount: number;
    deliveryTime: string;
    pickupTime: string;
    minOrder: number;
    freeDeliveryThreshold: number;
    deliveryFee: number;
    address: string;
    phone: string;
    hours: string;
  };
  categories: MenuCategory[];
  items: MenuItem[];
}
