import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Save, AlertCircle, CheckCircle2 } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { Transaction, View, Category } from '../../types';

interface RegisterExpenseViewProps {
  onNavigate: (view: View) => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
}

const CATEGORIES: Category[] = [
  { name: 'Alimentación', iconName: 'UtensilsCrossed', color: 'bg-orange-500/20 text-orange-400' },
  { name: 'Transporte', iconName: 'Bus', color: 'bg-blue-500/20 text-blue-400' },
  { name: 'Servicios públicos', iconName: 'Zap', color: 'bg-teal-500/20 text-teal-400' },
  { name: 'Entretenimiento y ocio', iconName: 'Film', color: 'bg-purple-500/20 text-purple-400' },
  { name: 'Ropa y compras personales', iconName: 'ShoppingBag', color: 'bg-pink-500/20 text-pink-400' },
];

export default function RegisterExpenseView({ 
  onNavigate, 
  onAddTransaction 
}: RegisterExpenseViewProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>(CATEGORIES[0]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!description || !amount) {
      setError('Por favor completa todos los campos.');
      return;
    }

    const numAmount = parseFloat(amount.replace(/[^\d]/g, ''));
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Por favor ingresa un monto válido.');
      return;
    }

    const newTransaction: Omit<Transaction, 'id'> = {
      description,
      amount: numAmount,
      category: selectedCategory.name,
      iconName: selectedCategory.iconName,
      date: new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }),
    };

    onAddTransaction(newTransaction);
    setShowSuccess(true);
    
    // Auto-navigate back to dashboard after a delay
    setTimeout(() => {
      onNavigate('dashboard');
    }, 1500);
  };

  if (showSuccess) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle2 size={48} className="text-emerald-500" />
        </motion.div>
        <h2 className="text-2xl font-bold text-white mb-2">¡Gasto registrado!</h2>
        <p className="text-slate-500">Se ha guardado correctamente en tu presupuesto.</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-md mx-auto space-y-6"
    >
      <div className="flex items-center gap-4">
        <button 
          onClick={() => onNavigate('dashboard')}
          className="p-2 hover:bg-white/5 rounded-xl transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-2xl font-bold text-white">Registrar Gasto</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="p-6 rounded-3xl border border-white/5 bg-[#151a28] backdrop-blur-xl space-y-6">
          {/* Description */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">¿En qué gastaste?</label>
            <input 
              type="text" 
              placeholder="Ej. Almuerzo, Uber, Factura luz"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
            />
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Monto (COP)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-bold">$</span>
              <input 
                type="text" 
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 pl-8 text-2xl font-bold text-white placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              />
            </div>
          </div>

          {/* Categories Grid */}
          <div className="space-y-3">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Categoría</label>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => {
                const Icon = (LucideIcons as any)[cat.iconName];
                const isActive = selectedCategory.name === cat.name;
                
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex items-center gap-2 p-3 rounded-2xl transition-all border ${
                      isActive 
                        ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20' 
                        : 'bg-white/5 border-transparent text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg ${isActive ? 'bg-white/20' : cat.color}`}>
                      <Icon size={14} />
                    </div>
                    <span className="text-[10px] font-bold truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, x: -10 }} 
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-rose-500 text-sm font-medium px-2"
          >
            <AlertCircle size={16} />
            {error}
          </motion.div>
        )}

        <button 
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-900/30 transition-all active:scale-95"
        >
          <Save size={20} />
          Guardar Gasto
        </button>
      </form>
    </motion.div>
  );
}
