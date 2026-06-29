import { motion } from 'motion/react';
import { BudgetSummary } from '../types';
import { formatCurrency } from '../lib/utils';

interface MonthProgressProps {
  summary: BudgetSummary;
}

export default function MonthProgress({ summary }: MonthProgressProps) {
  const spentPercentage = summary.monthlyBudget > 0 
    ? (summary.totalSpent / summary.monthlyBudget) * 100 
    : 100;
  
  const remainingPercentage = Math.max(0, 100 - spentPercentage);
  const isOverBudget = summary.availableBalance < 0;
  
  // SVG Circle parameters
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  // Clamp percentage for visualization
  const clampedPercentage = Math.min(100, spentPercentage);
  const offset = circumference - (clampedPercentage / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-8 rounded-3xl border border-white/5 bg-[#151a28] backdrop-blur-xl"
    >
      <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-8">Progreso del Mes</h3>
      
      <div className="flex items-center gap-8">
        <div className="relative w-28 h-28 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="56"
              cy="56"
              r={radius}
              stroke="currentColor"
              strokeWidth="10"
              fill="transparent"
              className="text-slate-800"
            />
            <motion.circle
              cx="56"
              cy="56"
              r={radius}
              stroke="currentColor"
              strokeWidth="10"
              fill="transparent"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className={isOverBudget ? "text-rose-500" : "text-blue-600"}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-2xl font-bold ${isOverBudget ? 'text-rose-500' : 'text-white'}`}>
              {Math.round(spentPercentage)}%
            </span>
            <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Gastado</span>
          </div>
        </div>

        <div className="flex-1 space-y-4">
          <div>
            <p className={`text-lg font-bold tracking-tight ${isOverBudget ? 'text-rose-400' : 'text-white'}`}>
              $ {summary.totalSpent.toLocaleString('es-CO')} <span className="text-[10px] text-slate-500 ml-1">COP</span>
            </p>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">
              de $ {summary.monthlyBudget.toLocaleString('es-CO')} COP
            </p>
          </div>
          
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${clampedPercentage}%` }}
              className={`h-full ${isOverBudget ? 'bg-rose-500' : 'bg-blue-600'}`}
            />
          </div>
          
          <p className="text-[11px] text-slate-500 font-medium leading-relaxed italic">
            {isOverBudget 
              ? `Has excedido tu presupuesto por $ ${Math.abs(summary.availableBalance).toLocaleString('es-CO')} COP.`
              : `Te queda el ${Math.round(remainingPercentage)}% de tu presupuesto para los próximos días.`}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
