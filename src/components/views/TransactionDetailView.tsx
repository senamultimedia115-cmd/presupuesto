import { motion } from 'motion/react';
import { ArrowLeft, Edit2, Trash2, Calendar, Tag, CreditCard, Info } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { Transaction, View } from '../../types';

interface TransactionDetailViewProps {
  transaction: Transaction | null;
  onNavigate: (view: View) => void;
}

export default function TransactionDetailView({ 
  transaction, 
  onNavigate 
}: TransactionDetailViewProps) {
  if (!transaction) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-2xl mx-auto py-20 text-center space-y-4"
      >
        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto opacity-20">
          <Info size={32} className="text-white" />
        </div>
        <p className="text-slate-500 font-medium text-lg">
          Selecciona un gasto en Movimientos para ver el detalle
        </p>
        <button 
          onClick={() => onNavigate('movements')}
          className="text-blue-400 font-bold uppercase tracking-widest text-xs hover:text-blue-300"
        >
          Ir a Movimientos
        </button>
      </motion.div>
    );
  }

  const IconComponent = (LucideIcons as any)[transaction.iconName] || LucideIcons.HelpCircle;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="max-w-2xl mx-auto space-y-6"
    >
      <div className="flex items-center justify-between">
        <button 
          onClick={() => onNavigate('movements')}
          className="p-2 hover:bg-white/5 rounded-xl transition-colors flex items-center gap-2 text-slate-400 hover:text-white"
        >
          <ArrowLeft size={20} />
          <span>Volver</span>
        </button>
        <div className="flex gap-2">
          <button className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all">
            <Edit2 size={18} />
          </button>
          <button className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 rounded-xl text-rose-500 transition-all">
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      <div className="p-8 rounded-[40px] border border-white/5 bg-[#151a28] backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
        
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-6 shadow-2xl">
            <IconComponent size={36} className="text-blue-400" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">{transaction.description}</h2>
          <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-xs mb-8">{transaction.category}</p>
          
          <div className="text-5xl font-black text-white tracking-tighter mb-10">
            $ {transaction.amount.toLocaleString('es-CO')}
            <span className="text-lg font-bold text-slate-600 ml-2">COP</span>
          </div>

          <div className="w-full grid grid-cols-1 gap-4 text-left">
            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
              <Calendar className="text-blue-500" size={20} />
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Fecha</p>
                <p className="text-sm font-bold text-white">{transaction.date}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
              <Tag className="text-emerald-500" size={20} />
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Categoría</p>
                <p className="text-sm font-bold text-white">{transaction.category}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
              <CreditCard className="text-rose-500" size={20} />
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Método de pago</p>
                <p className="text-sm font-bold text-white">Efectivo / Débito</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5">
              <Info className="text-slate-400" size={20} />
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Nota</p>
                <p className="text-sm font-medium text-slate-400">Sin notas adicionales.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
