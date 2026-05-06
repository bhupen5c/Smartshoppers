/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ShoppingItem {
  id: string;
  name: string;
  category: string;
  quantity?: string;
  isEssential: boolean;
}

export interface StoreLocation {
  name: string;
  address: string;
  distance: string;
  vibe: 'budget' | 'premium' | 'all-rounder';
  coordinates?: { lat: number; lng: number };
}

export interface ProductDiscovery {
  id: string;
  originalItem: string;
  suggestedProduct: string;
  brand: string;
  reason: string;
  pricePoint: 'lower' | 'similar' | 'premium';
  imageUrl?: string;
  link?: string;
}

export interface ItemComparison {
  store: string;
  brand: string;
  price: string;
  availability: 'available' | 'not-available';
  valueRank: number;
}

export interface MarketIntelligence {
  [itemName: string]: ItemComparison[];
}

export interface ShoppingPlan {
  strategy: 'value' | 'speed';
  estimatedCost: string;
  totalTime: string;
  savings: string;
  stores: {
    store: StoreLocation;
    items: string[];
  }[];
  discoveries: ProductDiscovery[];
  marketIntelligence: MarketIntelligence;
}
