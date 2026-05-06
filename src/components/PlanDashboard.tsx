import { ShoppingPlan } from '../types';
import { Zap, Wallet, ArrowRight, Clock, MapPin, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  plans: ShoppingPlan[];
  onSelectPlan: (plan: ShoppingPlan) => void;
}

export default function PlanDashboard({ plans, onSelectPlan }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 w-full max-w-6xl mx-auto px-12">
      {plans.map((plan, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1 }}
          onClick={() => onSelectPlan(plan)}
          className={`group cursor-pointer p-10 rounded-[3rem] transition-all duration-500 border ${
            plan.strategy === 'value' 
              ? 'bg-sage-accent text-white border-transparent' 
              : 'bg-white text-sage-ink border-sage-border hover:shadow-2xl'
          }`}
        >
          <div className="flex items-start justify-between mb-12">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-serif italic border ${
              plan.strategy === 'value' ? 'bg-white text-sage-accent border-white/20' : 'bg-sage-ink text-white border-sage-ink'
            }`}>
              {idx + 1}
            </div>
            <div className="text-right">
              <span className={`block text-[10px] uppercase tracking-[0.2em] font-bold mb-1 ${plan.strategy === 'value' ? 'opacity-60' : 'opacity-40'}`}>
                Strategy
              </span>
              <h2 className="text-3xl font-serif italic capitalize leading-none">{plan.strategy}</h2>
            </div>
          </div>

          <div className="space-y-6 mb-12">
            <div className="flex justify-between items-end border-b border-current pb-4 opacity-80">
              <span className="text-[10px] uppercase tracking-widest font-bold">Projected Cost</span>
              <span className="text-2xl font-light">{plan.estimatedCost}</span>
            </div>
            <div className="flex justify-between items-end border-b border-current pb-4 opacity-80">
              <span className="text-[10px] uppercase tracking-widest font-bold">Route Density</span>
              <span className="text-2xl font-light">{plan.totalTime}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex -space-x-3">
              {plan.stores.map((_, i) => (
                <div key={i} className={`w-10 h-10 rounded-full border-2 border-current flex items-center justify-center bg-transparent backdrop-blur-sm text-[10px] font-bold`}>
                  S{i+1}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em]">
              <span>Select Strategy</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-2 transition-transform" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
