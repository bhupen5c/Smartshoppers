import { GoogleGenAI, Type } from "@google/genai";
import { ShoppingItem, ShoppingPlan } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateShoppingStrategies(items: ShoppingItem[], location?: { lat: number; lng: number }): Promise<ShoppingPlan[]> {
  const itemsText = items.map(i => `${i.name} ${i.quantity ? `(${i.quantity})` : ''} [${i.category}] ${i.isEssential ? '*ESSENTIAL*' : ''}`).join(", ");
  const locationContext = location 
    ? `The user is currently at Latitude: ${location.lat}, Longitude: ${location.lng} in Australia.` 
    : "The user is in a major Australian city (like Sydney or Melbourne).";

  const prompt = `Analyze this shopping list and generate TWO distinct plans optimized for the user's specific location:
${locationContext}

Plan Strategies:
1. "Speed Runner": Minimal stops. PRIORITIZE getting all *ESSENTIAL* items in the fewest possible stops. Non-essential items can be excluded if they require an extra stop at a far-away store.
2. "Value Master": Split list across 2-3 stores (like Aldi, Chemist Warehouse, IGA) to maximize savings. For *ESSENTIAL* items, find the best price but ensure they are included. Non-essential items should only be included if they are at one of the already-visited stores and offer good value.

For each plan, include:
- Estimated AUD cost and total travel time.
- Real-sounding Australian store names that would exist near these coordinates.
- For each store, include 'coordinates' (lat/lng) that are geographically plausible distances from the user's location.
- Which items go to which store (only include items the plan actually suggests buying).
- 2-3 "Discovery" products (Australian brands). For each discovery, provide a 'link' which is a Google Search URL for the suggested product (e.g., https://www.google.com/search?q=Haighs+Dark+Chocolate+70%).
- "Market Intelligence": For EVERY item in the shopping list, provide a comparison. List 3-4 other Australian retailers (Woolworths, Coles, Aldi, Chemist Warehouse, IGA, Harris Farm, or a Servo/7-Eleven) and rank them by value (1 being best). If an item is likely not available at a specific retailer (e.g. fresh chicken at a Servo), mark availability as 'not-available'.

List items (Essential marked with *ESSENTIAL*): ${itemsText}`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            strategy: { type: Type.STRING, enum: ['value', 'speed'] },
            estimatedCost: { type: Type.STRING },
            totalTime: { type: Type.STRING },
            savings: { type: Type.STRING },
            stores: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  store: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      address: { type: Type.STRING },
                      distance: { type: Type.STRING },
                      vibe: { type: Type.STRING, enum: ['budget', 'premium', 'all-rounder'] },
                      coordinates: {
                        type: Type.OBJECT,
                        properties: {
                          lat: { type: Type.NUMBER },
                          lng: { type: Type.NUMBER }
                        },
                        required: ['lat', 'lng']
                      }
                    },
                    required: ['name', 'address', 'distance', 'vibe', 'coordinates']
                  },
                  items: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ['store', 'items']
              }
            },
            discoveries: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  originalItem: { type: Type.STRING },
                  suggestedProduct: { type: Type.STRING },
                  brand: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  pricePoint: { type: Type.STRING, enum: ['lower', 'similar', 'premium'] },
                  link: { type: Type.STRING }
                },
                required: ['id', 'originalItem', 'suggestedProduct', 'brand', 'reason', 'pricePoint', 'link']
              }
            },
            marketIntelligence: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  itemName: { type: Type.STRING },
                  comparisons: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        store: { type: Type.STRING },
                        brand: { type: Type.STRING },
                        price: { type: Type.STRING },
                        availability: { type: Type.STRING, enum: ['available', 'not-available'] },
                        valueRank: { type: Type.NUMBER }
                      },
                      required: ['store', 'brand', 'price', 'availability', 'valueRank']
                    }
                  }
                },
                required: ['itemName', 'comparisons']
              }
            }
          },
          required: ['strategy', 'estimatedCost', 'totalTime', 'savings', 'stores', 'discoveries', 'marketIntelligence']
        }
      }
    }
  });

  try {
    const rawPlans = JSON.parse(response.text || "[]");
    return rawPlans.map((plan: any) => {
      const marketIntelligence: any = {};
      plan.marketIntelligence?.forEach((item: any) => {
        marketIntelligence[item.itemName] = item.comparisons;
      });
      return { ...plan, marketIntelligence };
    });
  } catch (e) {
    console.error("AI Response Parsing Error:", e);
    return [];
  }
}

export async function categorizeItem(itemName: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Categorize this shopping item into one short word (e.g., Produce, Dairy, Meat, Pantry, Household): "${itemName}"`,
  });
  return response.text?.trim() || "Pantry";
}
