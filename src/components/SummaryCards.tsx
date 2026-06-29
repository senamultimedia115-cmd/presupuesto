import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Wallet, TrendingDown, LayoutGrid, Edit2, Check, X } from 'lucide-react';
import { BudgetSummary } from '../types';
import { formatCurrency } from '../lib/utils';

interface SummaryCardProps {
  summary: BudgetSummary;
  onUpdateBudget?: (newBudget: number) => void;
}

export default function SummaryCards({ summary, onUpdateBudget }: SummaryCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempBudget, setTempBudget] = useState(summary.monthlyBudget.toString());

  const handleSave = () => {
    const num = parseFloat(tempBudget.replace(/[^\d]/g, ''));
    if (!isNaN(num) && num > 0) {
      onUpdateBudget?.(num);
      setIsEditing(false);
    }
  };

  const cards = [
    {
      id: 'budget',
      title: 'PRESUPUESTO MENSUAL',
      value: summary.monthlyBudget,
      icon: Wallet,
      amountColor: 'text-white',
      bgColor: 'bg-[#151a28]',
      borderColor: 'border-white/5',
      iconColor: 'text-blue-400',
      editable: true,
    },
    {
      id: 'spent',
      title: 'TOTAL GASTADO',
      value: summary.totalSpent,
      icon: TrendingDown,
      amountColor: 'text-rose-500',
      bgColor: 'bg-[#151a28]',
      borderColor: 'border-rose-500/30 border-l-rose-500 border-l-2',
      iconColor: 'text-rose-400',
    },
    {
      id: 'available',
      title: 'SALDO DISPONIBLE',
      value: summary.availableBalance,
      icon: LayoutGrid,
      amountColor: 'text-white',
      bgColor: 'bg-[#4338ca]',
      borderColor: 'border-white/10',
      iconColor: 'text-white/80',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {cards.map((card, index) => (
        <motion.div
          key={card.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className={`p-6 rounded-3xl border backdrop-blur-xl flex items-center gap-5 transition-all ${card.bgColor} ${card.borderColor}`}
        >
          <div className="p-3.5 rounded-2xl bg-white/5 flex items-center justify-center">
            <card.icon size={22} className={card.iconColor} />
          </div>
          <div className="flex-grow">
            <div className="flex justify-between items-center mb-1">
              <p className="text-[9px] font-bold text-slate-500 tracking-[0.2em]">{card.title}</p>
              {card.editable && !isEditing && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="p-1 hover:bg-white/10 rounded-md text-slate-500 hover:text-white transition-colors"
                >
                  <Edit2 size={12} />
                </button>
              )}
            </div>
            
            {card.editable && isEditing ? (
              <div className="flex items-center gap-2">
                <input 
                  autoFocus
                  type="text" 
                  value={tempBudget}
                  onChange={(e) => setTempBudget(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                  className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-sm font-bold text-white w-full focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button onClick={handleSave} className="p-1 bg-emerald-500/20 text-emerald-500 rounded-md">
                  <Check size={14} />
                </button>
                <button onClick={() => setIsEditing(false)} className="p-1 bg-white/5 text-slate-400 rounded-md">
                  <X size={14} />
                </button>
              </div>
            ) : (
              <h3 className={`text-2xl font-bold ${card.amountColor} tracking-tight`}>
                $ {card.value.toLocaleString('es-CO')} <span className="text-[10px] font-normal opacity-40 ml-1">COP</span>
              </h3>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
