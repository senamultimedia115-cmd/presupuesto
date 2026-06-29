import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Save, AlertCircle, CheckCircle2, Banknote, Calendar, Tag, CreditCard, AlignLeft } from 'lucide-react';
import { Transaction, View } from '../../types';

interface RegisterIncomeViewProps {
  onNavigate: (view: View) => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id'>) => void;
}

const INCOME_CATEGORIES = [
  'Salario',
  'Trabajo independiente',
  'Negocio',
  'Inversiones',
  'Regalo',
  'Bonificación',
  'Reembolso',
  'Otro'
];

const PAYMENT_METHODS = [
  'Efectivo',
  'Cuenta bancaria',
  'Nequi',
  'Daviplata',
  'Tarjeta',
  'Otro'
];

export default function RegisterIncomeView({ 
  onNavigate, 
  onAddTransaction 
}: RegisterIncomeViewProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(INCOME_CATEGORIES[0]);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [observations, setObservations] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatCOP = (val: string) => {
    const num = val.replace(/[^\d]/g, '');
    if (!num) return '';
    return new Intl.NumberFormat('es-CO').format(parseInt(num));
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^\d]/g, '');
    setAmount(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!description || !amount) {
      setError('Por favor completa los campos obligatorios (Valor y Descripción).');
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('El valor debe ser mayor que cero.');
      return;
    }

    const formattedDate = new Date(date).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });

    const newTransaction: Omit<Transaction, 'id'> = {
      description,
      amount: numAmount,
      category,
      iconName: 'Banknote',
      date: formattedDate,
      type: 'income',
      paymentMethod,
      observations
    };

    onAddTransaction(newTransaction);
    setShowSuccess(true);
    
    setTimeout(() => {
      onNavigate('dashboard');
    }, 1500);
  };

  if (showSuccess) {
    return (
      <div className="max-w-md mx-auto text-center py-20 relative z-10">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle2 size={48} className="text-emerald-500" />
        </motion.div>
        <h2 className="text-2xl font-bold text-white mb-2">¡Ingreso registrado!</h2>
        <p className="text-slate-500">✅ Ingreso registrado correctamente.</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-xl mx-auto space-y-6 pb-12"
    >
      <div className="flex items-center gap-4">
        <button 
          onClick={() => onNavigate('dashboard')}
          className="p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400 hover:text-white"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-2xl font-bold text-white">Registrar Nuevo Ingreso</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="p-8 rounded-[32px] border border-white/5 bg-[#151a28] backdrop-blur-xl space-y-8">
          
          {/* Amount Field */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">
              <Banknote size={14} className="text-emerald-500" />
              Valor del ingreso (Obligatorio)
            </label>
            <div className="relative group">
              <div className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-2xl group-focus-within:text-emerald-500 transition-colors">$</div>
              <input 
                type="text" 
                placeholder="0"
                value={formatCOP(amount)}
                onChange={handleAmountChange}
                className="w-full bg-white/5 border border-white/5 rounded-3xl p-6 pl-12 text-3xl font-black text-white placeholder-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
              />
              <div className="absolute right-6 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-600 uppercase tracking-widest">COP</div>
            </div>
          </div>

          {/* Grid for Description, Category, Date, Method */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Descripción</label>
              <input 
                type="text" 
                placeholder="Ej. Salario, Freelance..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 text-white placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all text-sm font-medium"
              />
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">
                <Tag size={12} />
                Categoría
              </label>
              <select 
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all text-sm font-medium appearance-none cursor-pointer"
              >
                {INCOME_CATEGORIES.map(cat => <option key={cat} value={cat} className="bg-[#0a0f1d]">{cat}</option>)}
              </select>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">
                <Calendar size={12} />
                Fecha
              </label>
              <input 
                type="date" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all text-sm font-medium appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">
                <CreditCard size={12} />
                Medio de pago
              </label>
              <select 
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all text-sm font-medium appearance-none cursor-pointer"
              >
                {PAYMENT_METHODS.map(m => <option key={m} value={m} className="bg-[#0a0f1d]">{m}</option>)}
              </select>
            </div>
          </div>

          {/* Observations */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">
              <AlignLeft size={12} />
              Observaciones (Opcional)
            </label>
            <textarea 
              placeholder="Añade detalles adicionales..."
              rows={3}
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 text-white placeholder-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all text-sm font-medium resize-none"
            />
          </div>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, x: -10 }} 
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-rose-500 text-sm font-bold bg-rose-500/10 p-4 rounded-2xl border border-rose-500/20"
          >
            <AlertCircle size={18} />
            {error}
          </motion.div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <button 
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="w-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white py-5 rounded-2xl font-bold transition-all border border-white/5"
          >
            Cancelar
          </button>
          <button 
            type="submit"
            className="w-full bg-[#5B3DF5] hover:bg-[#4a2ed4] text-white py-5 rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40 transition-all active:scale-95 group"
          >
            <Save size={20} className="group-hover:translate-y-[-1px] transition-transform" />
            Guardar ingreso
          </button>
        </div>
      </form>
    </motion.div>
  );
}
