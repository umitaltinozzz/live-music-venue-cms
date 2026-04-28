// Ä°Ã§erik modelleri iÃ§in TypeScript tipleri

// Base model - tÃ¼m iÃ§erik tiplerinin temel Ã¶zellikleri
export interface BaseContent {
  id: number;
  created_at: string;
  updated_at: string;
  is_active: boolean;
  lang?: string; // Ã‡oklu dil desteÄŸi iÃ§in
}

// Hero Section iÃ§erik modeli
export interface HeroContent extends BaseContent {
  title: string;
  subtitle: string;
  description: string;
  background_image: string;
  button_text: string;
  button_url: string;
  show_countdown: boolean;
  countdown_date: string; // ISO date format
  countdown_title: string;
  content_data?: Record<string, any>; // Ek dinamik iÃ§erik alanlarÄ±
}

// About Section iÃ§erik modeli
export interface AboutContent extends BaseContent {
  title: string;
  subtitle?: string;
  content: string;
  image?: string;
  button_text?: string;
  button_url?: string;
  features?: {
    icon: string;
    title: string;
    description: string;
  }[];
  content_data?: Record<string, any>;
}

// Artist iÃ§erik modeli
export interface Artist extends BaseContent {
  name: string;
  role: string;
  bio?: string;
  image?: string;
  content_data?: Record<string, any>;
}

// Event iÃ§erik modeli
export interface Event extends BaseContent {
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  image?: string;
  ticket_url?: string;
  price?: string;
  is_featured?: boolean;
  content_data?: Record<string, any>;
}

// Artists Section iÃ§erik modeli
export interface ArtistsSection extends BaseContent {
  title: string;
  subtitle?: string;
  description?: string;
  featured_artists?: number[]; // Ã–ne Ã§Ä±kan sanatÃ§Ä±lar
  show_all_link?: boolean;
  content_data?: Record<string, any>;
}

// Events Section iÃ§erik modeli
export interface EventsSection extends BaseContent {
  title: string;
  subtitle?: string;
  description?: string;
  featured_events?: number[]; // Ã–ne Ã§Ä±kan etkinlikler
  show_all_link?: boolean;
  content_data?: Record<string, any>;
}

// Footer iÃ§erik modeli
export interface FooterContent extends BaseContent {
  description: string;
  copyright_text: string;
  logo?: string;
  address?: string;
  email?: string;
  phone?: string;
  nav_links?: {
    label: string;
    href: string;
  }[];
  content_data?: Record<string, any>;
}

// Ä°letiÅŸim formu model
export interface ContactFormSubmission extends BaseContent {
  name: string;
  email: string;
  subject?: string;
  message: string;
  is_read: boolean;
}

// API YanÄ±t modelleri
export interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
} 
