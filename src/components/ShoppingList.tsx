import React, { useState } from 'react';
import { Plus, Trash2, Tag, Loader2, Star } from 'lucide-react';
import { ShoppingItem } from '../types';
import { categorizeItem } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  items: ShoppingItem[];
  setItems: React.Dispatch<React.SetStateAction<ShoppingItem[]>>;
}

export default function ShoppingList({ items, setItems }: Props) {
  const [inputValue, setInputValue] = useState('');
  const [quantityValue, setQuantityValue] = useState('');
  const [isEssential, setIsEssential] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setIsAdding(true);
    try {
      const category = await categorizeItem(inputValue);
      const newItem: ShoppingItem = {
        id: Math.random().toString(36).substr(2, 9),
        name: inputValue.trim(),
        quantity: quantityValue.trim() || undefined,
        category,
        isEssential,
      };
      setItems([...items, newItem]);
      setInputValue('');
      setQuantityValue('');
      setIsEssential(false);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAdding(false);
    }
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const toggleEssential = (id: string) => {
    setItems(items.map(item => 
      item.id === id ? { ...item, isEssential: !item.isEssential } : item
    ));
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col md:flex-row gap-12">
      <div className="w-full md:w-1/3">
        <h2 className="text-[10px] uppercase tracking-[0.2em] font-bold mb-6 opacity-40">Current Manifest ({items.length})</h2>
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex justify-between items-center group border-b border-transparent hover:border-sage-accent transition-colors pb-1"
              >
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{item.name}</span>
                    <button 
                      onClick={() => toggleEssential(item.id)}
                      className={`transition-colors ${item.isEssential ? 'text-sage-accent' : 'opacity-20 hover:opacity-100 text-sage-ink'}`}
                    >
                      <Star className={`w-3 h-3 ${item.isEssential ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  {item.quantity && <span className="text-[10px] opacity-40 font-bold italic">{item.quantity}</span>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] opacity-40 uppercase tracking-tighter">{item.category}</span>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="opacity-0 group-hover:opacity-100 text-sage-accent transition-opacity"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {items.length === 0 && (
            <p className="text-sm italic opacity-30">Manifest is currently empty.</p>
          )}
        </div>
      </div>

      <div className="flex-1">
        <form onSubmit={addItem} className="flex flex-col gap-6 mb-8 group">
          <div className="flex flex-col md:flex-row gap-4 md:gap-8">
            <div className="flex-1">
              <label className="text-[10px] uppercase tracking-widest font-bold opacity-30 mb-1 block">Provision Name</label>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="e.g. Sourdough"
                disabled={isAdding}
                className="w-full h-12 bg-transparent border-b border-sage-ink/20 text-xl font-serif italic focus:outline-none focus:border-sage-accent transition-all placeholder:text-sage-ink/10 disabled:opacity-50"
              />
            </div>
            <div className="w-full md:w-32">
              <label className="text-[10px] uppercase tracking-widest font-bold opacity-30 mb-1 block">Quantity</label>
              <input
                type="text"
                value={quantityValue}
                onChange={(e) => setQuantityValue(e.target.value)}
                placeholder="2 units"
                disabled={isAdding}
                className="w-full h-12 bg-transparent border-b border-sage-ink/20 text-xl font-serif italic focus:outline-none focus:border-sage-accent transition-all placeholder:text-sage-ink/10 disabled:opacity-50"
              />
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsEssential(!isEssential)}
              className={`flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold transition-colors ${isEssential ? 'text-sage-accent' : 'opacity-40 hover:opacity-100 text-sage-ink'}`}
            >
              <Star className={`w-3 h-3 ${isEssential ? 'fill-current' : ''}`} />
              <span>{isEssential ? 'Marked as Essential' : 'Mark as Essential'}</span>
            </button>
            <button
              type="submit"
              disabled={isAdding || !inputValue.trim()}
              className="flex items-center gap-2 text-sage-ink hover:text-sage-accent transition-colors disabled:opacity-20 font-bold text-[10px] uppercase tracking-widest"
            >
              <span>Add to Manifest</span>
              {isAdding ? <Loader2 className="w-4 h-4 animate-spin text-sage-accent" /> : <Plus className="w-6 h-6 border border-current rounded-full p-1" />}
            </button>
          </div>
        </form>
        
        <div className="p-8 bg-sage-surface rounded-[2rem] border border-sage-border/50">
          <p className="text-xs leading-relaxed italic opacity-60 font-medium">
            "We categorize your manifest in real-time using generative intelligence to ensure location-based routing is as precise as possible."
          </p>
        </div>
      </div>
    </div>
  );
}
