import { useState, useMemo, useEffect } from 'react';
import { ShoppingPlan } from '../types';
import { ArrowLeft, MapPin, Sparkles, AlertCircle, ShoppingBag, ExternalLink, Filter, ArrowUpDown, Calendar, Eye, EyeOff, Navigation, Info, X, Trophy, Store } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

interface Props {
  plan: ShoppingPlan;
  onBack: () => void;
  userLocation?: { lat: number; lng: number };
}

type VibeFilter = 'all' | 'budget' | 'premium' | 'all-rounder';
type SortBy = 'original' | 'distance' | 'name';

// Map fix for Leaflet icons
const storeIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
  iconRetinaUrl: 'https://cdn-icons-png.flaticon.com/512/684/684908.png',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const userIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
  iconRetinaUrl: 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

function MapRecenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);
  return null;
}

export default function PlanDetail({ plan, onBack, userLocation }: Props) {
  const [vibeFilter, setVibeFilter] = useState<VibeFilter>('all');
  const [sortBy, setSortBy] = useState<SortBy>('original');
  const [showMarkers, setShowMarkers] = useState(true);
  const [showPath, setShowPath] = useState(true);
  const [selectedItemForIntel, setSelectedItemForIntel] = useState<string | null>(null);

  const handleAddToCalendar = () => {
    const title = `Shopping Trip: ${plan.strategy === 'speed' ? 'Express' : 'Value'} Roadmap`;
    
    let details = `Your personalized shopping route with Procura.\n\n`;
    plan.stores.forEach((stop, i) => {
      details += `${i + 1}. ${stop.store.name}\n`;
      details += `   Address: ${stop.store.address}\n`;
      details += `   Items: ${stop.items.join(', ')}\n\n`;
    });
    
    details += `Total Estimated Cost: ${plan.estimatedCost}\n`;
    details += `Projected Time: ${plan.totalTime}\n`;

    const location = plan.stores[0]?.store.address || 'Australian Selected Stores';
    
    // Default to a 2 hour window from "now"
    const now = new Date();
    const end = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    
    const formatDate = (date: Date) => date.toISOString().replace(/-|:|\.\d\d\d/g, "");
    
    const googleUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}&dates=${formatDate(now)}/${formatDate(end)}`;
    
    window.open(googleUrl, '_blank');
  };

  const parseDistance = (distStr: string) => {
    const match = distStr.match(/(\d+(\.\d+)?)/);
    return match ? parseFloat(match[0]) : 0;
  };

  const processedStores = useMemo(() => {
    let result = plan.stores.map((s, idx) => ({ ...s, originalIndex: idx }));

    if (vibeFilter !== 'all') {
      result = result.filter(s => s.store.vibe === vibeFilter);
    }

    if (sortBy === 'distance') {
      result.sort((a, b) => parseDistance(a.store.distance) - parseDistance(b.store.distance));
    } else if (sortBy === 'name') {
      result.sort((a, b) => a.store.name.localeCompare(b.store.name));
    } else {
      result.sort((a, b) => a.originalIndex - b.originalIndex);
    }

    return result;
  }, [plan.stores, vibeFilter, sortBy]);

  const mapCenter: [number, number] = userLocation 
    ? [userLocation.lat, userLocation.lng] 
    : (plan.stores[0]?.store.coordinates ? [plan.stores[0].store.coordinates.lat, plan.stores[0].store.coordinates.lng] : [-33.8688, 151.2093]);

  const polylinePoints: [number, number][] = [
    ...(userLocation ? [[userLocation.lat, userLocation.lng] as [number, number]] : []),
    ...plan.stores.map(s => [s.store.coordinates?.lat || 0, s.store.coordinates?.lng || 0] as [number, number])
  ].filter(p => p[0] !== 0);

  return (
    <div className="w-full max-w-6xl mx-auto py-12 px-12">
      <div className="flex items-end justify-between mb-16">
        <div>
          <button
            onClick={onBack}
            className="text-sage-accent hover:underline text-[10px] font-bold uppercase tracking-widest mb-4 flex items-center gap-2"
          >
            <ArrowLeft className="w-3 h-3" /> Back to Manifest
          </button>
          <h1 className="text-6xl font-serif italic tracking-tight">The Smart Plan</h1>
        </div>
        <div className="text-right">
          <span className="block text-[10px] uppercase tracking-widest opacity-40 mb-1 font-bold">Total Savings</span>
          <span className="text-3xl font-light text-sage-accent">{plan.savings}</span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-16">
        <div className="flex-1 space-y-12">
          {/* Map Integration */}
          <div className="w-full rounded-[3rem] overflow-hidden border border-sage-border shadow-sm h-[400px] relative">
            <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              />
              <MapRecenter center={mapCenter} />
              
              {userLocation && showMarkers && (
                <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
                  <Popup>
                    <span className="font-bold">Your Location</span>
                  </Popup>
                </Marker>
              )}

              {showMarkers && plan.stores.map((s, idx) => s.store.coordinates && (
                <Marker 
                  key={idx} 
                  position={[s.store.coordinates.lat, s.store.coordinates.lng]} 
                  icon={storeIcon}
                >
                  <Popup>
                    <div className="p-2 min-w-[150px] space-y-2">
                      <div>
                        <h4 className="font-bold text-sage-ink text-sm leading-tight">{s.store.name}</h4>
                        <p className="text-[9px] opacity-60 leading-tight">{s.store.address}</p>
                      </div>
                      <div className="pt-2 border-t border-sage-border">
                        <p className="text-[8px] uppercase tracking-widest font-bold opacity-40 mb-1">Items to Acquire</p>
                        <div className="flex flex-wrap gap-1">
                          {s.items.map((item, i) => (
                            <span key={i} className="text-[9px] bg-sage-surface px-1.5 py-0.5 rounded italic whitespace-nowrap">
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}

              {showPath && <Polyline positions={polylinePoints} color="#D1512D" weight={2} dashArray="5, 10" />}
            </MapContainer>
            <div className="absolute top-6 left-6 z-[1000] flex flex-col gap-2">
              <div className="bg-white/80 backdrop-blur-md border border-sage-border px-4 py-2 rounded-full shadow-sm">
                <span className="text-[8px] uppercase tracking-widest font-bold text-sage-ink/60 flex items-center gap-2">
                  <Navigation className="w-3 h-3 text-sage-accent" /> Live Trajectory
                </span>
              </div>
              <div className="bg-white/80 backdrop-blur-md border border-sage-border px-3 py-2 rounded-2xl shadow-sm flex flex-col gap-2">
                <button 
                  onClick={() => setShowMarkers(!showMarkers)}
                  className={`flex items-center gap-2 text-[8px] uppercase tracking-widest font-bold transition-colors ${showMarkers ? 'text-sage-ink' : 'text-sage-ink/40'}`}
                >
                  {showMarkers ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  Markers
                </button>
                <div className="h-px bg-sage-border w-full"></div>
                <button 
                  onClick={() => setShowPath(!showPath)}
                  className={`flex items-center gap-2 text-[8px] uppercase tracking-widest font-bold transition-colors ${showPath ? 'text-sage-ink' : 'text-sage-ink/40'}`}
                >
                  {showPath ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                  Route Path
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-sage-border pb-8">
              <h2 className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-40">Route Blueprint</h2>
              
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-3">
                  <Filter className="w-3 h-3 opacity-30" />
                  <div className="flex gap-2">
                    {(['all', 'budget', 'premium', 'all-rounder'] as VibeFilter[]).map((v) => (
                      <button
                        key={v}
                        onClick={() => setVibeFilter(v)}
                        className={`text-[8px] uppercase tracking-widest px-2 py-1 rounded-full border transition-all ${
                          vibeFilter === v 
                            ? 'bg-sage-ink text-white border-sage-ink' 
                            : 'border-sage-border text-sage-ink/40 hover:border-sage-ink'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="w-px h-4 bg-sage-border hidden md:block"></div>
                
                <div className="flex items-center gap-3">
                  <ArrowUpDown className="w-3 h-3 opacity-30" />
                  <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortBy)}
                    className="bg-transparent text-[8px] uppercase tracking-widest font-bold focus:outline-none cursor-pointer text-sage-ink/60 hover:text-sage-accent transition-colors"
                  >
                    <option value="original">Smart Order</option>
                    <option value="distance">By Proximity</option>
                    <option value="name">Alphabetical</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <AnimatePresence mode="popLayout">
                {processedStores.map((stop, stopIdx) => (
                  <motion.div
                    key={stop.store.name + stop.originalIndex}
                    layout
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.3 }}
                    className="group bg-white border border-sage-border rounded-[2.5rem] p-8 flex flex-col md:flex-row items-start md:items-center justify-between hover:shadow-xl transition-all duration-500"
                  >
                    <div className="flex items-center gap-8">
                      <div className="w-14 h-14 bg-sage-ink text-white flex items-center justify-center rounded-full text-2xl font-serif italic">
                        {stop.originalIndex + 1}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold tracking-tight mb-1">{stop.store.name}</h3>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] uppercase font-bold tracking-widest opacity-40">
                          <span>{stop.store.address}</span>
                          <span className="w-1 h-1 bg-current rounded-full opacity-20"></span>
                          <span className="flex items-center gap-1 text-sage-accent opacity-100">
                            <MapPin className="w-3 h-3" />
                            {stop.store.distance}
                          </span>
                          <span className="w-1 h-1 bg-current rounded-full opacity-20"></span>
                          <span>{stop.store.vibe}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-6 md:mt-0 flex items-center gap-4">
                      <div className="flex flex-wrap gap-2 max-w-[200px] justify-end">
                        {stop.items.map((item, i) => (
                          <button 
                            key={i} 
                            onClick={() => setSelectedItemForIntel(item)}
                            className="px-3 py-1 bg-sage-surface rounded-full text-[10px] font-bold opacity-60 hover:opacity-100 hover:bg-sage-accent hover:text-white transition-all flex items-center gap-1 group/item"
                          >
                            {item}
                            <Info className="w-2.5 h-2.5 opacity-0 group-hover/item:opacity-100 transition-opacity" />
                          </button>
                        ))}
                      </div>
                      <div className="w-px h-8 bg-sage-border mx-2 hidden md:block"></div>
                      <span className="text-xl font-medium text-sage-accent">{plan.estimatedCost}</span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {processedStores.length === 0 && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-20 text-center border-2 border-dashed border-sage-border rounded-[3rem]"
                >
                  <p className="font-serif italic text-xl opacity-30">No stores match your current filters.</p>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        <aside className="w-full lg:w-[320px] space-y-12">
          <div className="bg-sage-ink rounded-[3rem] p-10 text-white min-h-[500px] flex flex-col justify-between">
            <div className="space-y-8">
              <div className="text-sage-accent">
                <Sparkles className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-serif italic leading-tight">Discovered for you.</h2>
              
              <div className="space-y-10">
                {plan.discoveries.map((discovery, i) => (
                  <div key={i} className="group">
                    <p className="text-[10px] uppercase tracking-widest text-sage-accent font-bold mb-3">
                      {i === 0 ? 'Featured Maker' : 'Local Gem'}
                    </p>
                    <a 
                      href={discovery.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 group/link"
                    >
                      <h4 className="text-sm font-bold mb-1 group-hover:text-sage-accent transition-colors">
                        {discovery.suggestedProduct}
                      </h4>
                      <ExternalLink className="w-3 h-3 mb-1 opacity-0 group-hover/link:opacity-100 transition-opacity text-sage-accent" />
                    </a>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-[9px] uppercase tracking-widest font-black text-white/40">{discovery.brand}</span>
                      <span className="w-1 h-1 bg-white/20 rounded-full"></span>
                      <span className={`text-[9px] uppercase tracking-widest font-bold px-1.5 py-0.5 rounded border transition-colors ${
                        discovery.pricePoint === 'lower' ? 'border-green-500/30 text-green-400' :
                        discovery.pricePoint === 'premium' ? 'border-sage-accent/30 text-sage-accent' :
                        'border-white/20 text-white/60'
                      }`}>
                        {discovery.pricePoint === 'similar' ? 'Fair Value' : 
                         discovery.pricePoint === 'lower' ? 'Saving' : 'Premium'}
                      </span>
                    </div>
                    <p className="text-[10px] opacity-60 leading-relaxed italic">
                      Better alternative than your regular {discovery.originalItem}. "{discovery.reason}"
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <button className="w-full py-5 bg-sage-accent text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded-full hover:bg-white hover:text-sage-ink transition-all shadow-lg active:scale-95">
                Execute Route
              </button>
              <button 
                onClick={handleAddToCalendar}
                className="w-full py-5 border border-white/20 text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded-full hover:bg-white/10 transition-all flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" /> Add to Calendar
              </button>
            </div>
          </div>

          <div className="p-8 border border-sage-border rounded-[2.5rem] space-y-4">
            <h3 className="font-bold text-xs uppercase tracking-widest">Home Delivery</h3>
            <p className="text-xs opacity-60 leading-relaxed italic">
              All items are also available for delivery through **Woolworths Everyday** or **Coles Online**.
            </p>
            <button className="w-full py-3 bg-sage-surface text-sage-ink text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-sage-border transition-colors">
              Order Online
            </button>
          </div>
        </aside>
      </div>

      {/* Market Intelligence Hub Section */}
      <div className="mt-24 pt-24 border-t border-sage-border">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="max-w-2xl">
            <span className="block text-[10px] uppercase tracking-[0.3em] font-black text-sage-accent mb-4">Strategic Overview</span>
            <h2 className="text-5xl font-serif italic tracking-tight mb-6">Market Intelligence Hub</h2>
            <p className="text-sm opacity-50 leading-relaxed italic">
              A comprehensive cross-retailer analysis of your shopping manifest. Identifying the best value positions across the Australian market landscape.
            </p>
          </div>
          <div className="flex items-center gap-4 bg-sage-surface px-6 py-4 rounded-3xl border border-sage-border">
            <Trophy className="w-6 h-6 text-sage-accent" />
            <div>
              <span className="block text-[8px] uppercase tracking-widest font-bold opacity-40">Value Optimization</span>
              <span className="text-sm font-bold tracking-tight">Top Rankings Verified</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {Object.entries(plan.marketIntelligence).map(([itemName, comparisons]) => (
            <div key={itemName} className="bg-white border border-sage-border rounded-[2.5rem] p-8 hover:shadow-xl transition-all duration-500 group">
              <div className="flex items-start justify-between mb-8 border-b border-sage-border pb-6">
                <div>
                  <h3 className="text-xl font-bold tracking-tight mb-1">{itemName}</h3>
                  <span className="text-[10px] uppercase tracking-widest font-bold opacity-30">Manifest Item</span>
                </div>
                <button 
                  onClick={() => setSelectedItemForIntel(itemName)}
                  className="w-10 h-10 rounded-full border border-sage-border flex items-center justify-center hover:bg-sage-ink hover:text-white transition-all"
                >
                  <ArrowUpDown className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4">
                {comparisons.sort((a, b) => a.valueRank - b.valueRank).slice(0, 3).map((comp, idx) => (
                  <div key={idx} className="flex items-center justify-between group/row">
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        comp.valueRank === 1 ? 'bg-sage-accent text-white' : 'bg-sage-surface text-sage-ink/40'
                      }`}>
                        {comp.valueRank}
                      </div>
                      <div>
                        <p className="text-[10px] font-bold leading-none">{comp.brand}</p>
                        <p className="text-[8px] uppercase tracking-widest opacity-40 font-bold">{comp.store}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      {comp.availability === 'available' ? (
                        <p className="text-sm font-serif italic text-sage-accent">{comp.price}</p>
                      ) : (
                        <span className="text-[8px] uppercase tracking-widest font-bold text-red-500">N/A</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedItemForIntel && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItemForIntel(null)}
              className="absolute inset-0 bg-sage-ink/60 backdrop-blur-sm" 
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[3rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-sage-border flex items-center justify-between bg-sage-surface/30">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] font-black text-sage-accent mb-1 block">Market Intelligence</span>
                  <h3 className="text-2xl font-serif italic">{selectedItemForIntel}</h3>
                </div>
                <button 
                  onClick={() => setSelectedItemForIntel(null)}
                  className="w-10 h-10 rounded-full border border-sage-border flex items-center justify-center hover:bg-sage-ink hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="p-8 space-y-6 max-h-[60vh] overflow-y-auto">
                {plan.marketIntelligence[selectedItemForIntel] ? (
                  <div className="space-y-4">
                    {plan.marketIntelligence[selectedItemForIntel]
                      .sort((a, b) => a.valueRank - b.valueRank)
                      .map((comp, idx) => (
                        <div 
                          key={idx}
                          className={`p-5 rounded-2xl border transition-all flex items-center justify-between ${
                            comp.valueRank === 1 
                              ? 'bg-sage-surface/50 border-sage-accent/20' 
                              : 'bg-white border-sage-border'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                              comp.valueRank === 1 ? 'bg-sage-accent text-white' : 'bg-sage-surface text-sage-ink/40'
                            }`}>
                              {comp.valueRank === 1 ? <Trophy className="w-3 h-3" /> : comp.valueRank}
                            </div>
                            <div>
                              <p className="text-[10px] uppercase tracking-widest font-black opacity-30 leading-none mb-1">{comp.store}</p>
                              <h4 className="font-bold text-sm">{comp.brand}</h4>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            {comp.availability === 'available' ? (
                              <>
                                <p className="text-lg font-serif italic text-sage-accent leading-none">{comp.price}</p>
                                <span className="text-[8px] uppercase tracking-widest font-bold opacity-40">Est. Price</span>
                              </>
                            ) : (
                              <span className="text-[8px] uppercase tracking-widest font-bold text-red-500 bg-red-50 px-2 py-1 rounded">Not Available</span>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <div className="py-12 text-center">
                    <AlertCircle className="w-8 h-8 mx-auto opacity-20 mb-4" />
                    <p className="font-serif italic text-xl opacity-30">No comparison data available for this selection.</p>
                  </div>
                )}
              </div>
              
              <div className="p-8 bg-sage-surface/30 border-t border-sage-border">
                <p className="text-[9px] opacity-40 leading-relaxed italic">
                  * Market intelligence is generated based on real-time Australian retail trends. Actual store stock and pricing may vary by branch.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
