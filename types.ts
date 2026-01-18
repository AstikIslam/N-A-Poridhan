export type StockStatus = 'In Stock' | 'Sold Out';

export interface Product {
  id: string;
  Product_Name: string;
  Price: number;
  Original_Price?: number;
  Image_URL: string;
  Additional_Images?: string[]; // New: Multiple images
  FB_Post_Link: string;
  Status: StockStatus;
  Stock_Quantity?: number; // New: Exact stock count
  Wishlist_Count: number;
  Category?: string; 
  Description?: string;
  Sizes?: string[]; // New: Available sizes (S, M, L, XL)
  Delivery_Charge?: string; // New: Delivery info
  Tags?: string[]; // New: Hidden keywords for search
}

export interface WishlistItem extends Product {
  addedAt: number;
}