// Product types
export interface Product {
  id: number;
  name: string;
  slug: string;
  builder_type: string;
  image: string;
  dispatch_by_third_party: boolean;
  rating: number;
  total_ratings: number;
  display_name: string;
  enable_cod: boolean;
  selling_price: number;
  mrp: number;
  offer_message: string;
  status: 'active' | 'out_of_stock';
  priority: number;
  is_digital: boolean;
  tail_name: string;
  list_on_seo: boolean;
  processing_time: ProcessingTime;
}

export interface ProcessingTime {
  id: number;
  deleted_at: null;
  domain: string;
  created_at: string;
  updated_at: string;
  name: string;
  min_value: number;
  max_value: number;
  message: string;
}

// Collection types
export interface Collection {
  id: number;
  slug: string;
  name: string;
  image: string | null;
  sub_name: string | null;
  description: string;
  meta_title: string | null;
  meta_description: string | null;
  seo_keywords: string | null;
  status: 'active';
  list_on: string[];
  priority: number;
  products: CollectionProduct[];
}

export interface CollectionProduct {
  id: number;
  product: number;
  priority: number;
  product_item: Product;
}

// Cart types
export interface CartItem {
  product: Product;
  quantity: number;
  customization?: CustomizationData;
}

// Customization types
export interface CustomizationData {
  childName: string;
  childPhoto: string | null;
  croppedPhoto?: string | null;
  selectedStyle: string;
  additionalNotes: string;
  photoEditData?: PhotoEditData;
  theme?: string;
  colors?: {
    primary: string;
    secondary: string;
  };
}

export interface PhotoEditData {
  cropData?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  brightness?: number;
  contrast?: number;
  saturation?: number;
  filters?: {
    blur?: number;
    sepia?: number;
    grayscale?: number;
  };
}

// Testimonial types
export interface Testimonial {
  id: string;
  customerName: string;
  customerEmail: string;
  customerAvatar?: string;
  rating: number;
  title: string;
  content: string;
  product?: {
    id: string;
    name: string;
  };
  order?: string;
  isVerified: boolean;
  isPublished: boolean;
  publishedAt?: string;
  helpful: number;
  images?: string[];
  response?: {
    content: string;
    respondedAt: string;
    respondedBy: {
      id: string;
      name: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalTestimonials: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}