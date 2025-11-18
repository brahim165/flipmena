
export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role?: 'admin' | 'user';
  status: 'active' | 'unverified';
}

export enum EscrowStatus {
  AWAITING_PAYMENT = 'Awaiting Payment',
  PAYMENT_RECEIVED = 'Payment Received',
  TRANSFER_IN_PROGRESS = 'Transfer in Progress',
  DELIVERY_CONFIRMED = 'Delivery Confirmed',
  COMPLETED = 'Completed',
  DISPUTED = 'Disputed',
}

export interface Review {
  id: string;
  author: {
    id: string;
    name: string;
    avatar: string;
  };
  rating: number; // 1 to 5
  comment: string;
  createdAt: string;
}

export type OfferStatus = 'pending' | 'accepted' | 'declined' | 'countered';

export interface Offer {
  id: string;
  buyer: User;
  amount: number;
  status: OfferStatus;
  createdAt: string;
  counterAmount?: number;
}

export interface SocialAccount {
  platform: string;
  url: string;
  followers: number;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  imageUrls: string[];
  seller: User;
  isVerified: boolean;
  location: string;
  siteAge: number; // in months
  status?: 'active' | 'draft' | 'sold'; // New field
  stats: {
    monthlyRevenue: number;
    monthlyVisitors: number;
    profitMargin: number; // percentage
    profitMultiple: number;
    revenueMultiple: number;
  };
  verifications?: {
    googleAnalytics?: boolean;
    stripe?: boolean;
    shopify?: boolean;
    wordpress?: boolean;
  };
  socialAccounts?: SocialAccount[];
  createdAt: string;
  escrow?: {
    status: EscrowStatus;
    buyerId: string;
  }
  reviews?: Review[];
  details?: {
    performanceOverview?: string;
    revenueAndExpenses?: string;
    googleAnalyticsData?: string;
    visitorInsights?: string;

    monetizationMethods?: string;
    whatYouGet?: string;
    attachments?: string;
  };
  offers?: Offer[];
}

export interface Message {
  id: string;
  sender: User;
  receiver: User;
  text: string;
  timestamp: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  author: {
    name: string;
    avatar: string;
  };
  createdAt: string;
  metaDescription: string;
  keywords: string[];
  faq?: {
    question: string;
    answer: string;
  }[];
}

export interface Page {
  id: string;
  slug: string;
  title: string;
  content: string; // HTML content
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  text: string;
  link: string;
  isRead: boolean;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface SocialLinks {
  facebook?: string;
  twitter?: string;
  linkedin?: string;
}

export interface MenuItem {
  id: string;
  label: string;
  link: string;
}

export interface AppearanceSettings {
  primaryColor: string;
  fontFamily: string;
  baseFontSize: number;
  logoUrl: string;
  headerBgColor: string;
  footerBgColor: string;
  menuItems: MenuItem[];
}

export interface WebsiteSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  socialLinks: SocialLinks;
  appearance: AppearanceSettings;
}
