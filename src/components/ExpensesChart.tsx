import { motion } from 'motion/react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { DailyExpense } from '../types';
import { formatCurrency } from '../lib/utils';

interface ExpensesChartProps {
  data: DailyExpense[];
}

export default function ExpensesChart({ data }: ExpensesChartProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 }}
      className="p-8 rounded-3xl border border-white/5 bg-[#151a28] backdrop-blur-xl flex flex-col h-full"
    >
      <div className="flex justify-between items-center mb-8">
        <div>
          <h3 className="text-lg font-bold text-white">Comportamiento de Gastos Diarios</h3>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Gasto Diario</span>
        </div>
      </div>

      <div className="flex-grow h-[400px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
          >
            <defs>
              <linearGradient id="colorSpent" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4338ca" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#4338ca" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
            <XAxis 
              dataKey="day" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#475569', fontSize: 10, fontWeight: 600 }}
              tickFormatter={(value) => `${value} Jun`}
              ticks={[1, 7, 14, 21, 28, 30]}
              dy={20}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#475569', fontSize: 10, fontWeight: 600 }}
              tickFormatter={(value) => value === 0 ? '0' : `$${(value / 1000).toFixed(0)}k`}
              dx={-10}
            />
            <Tooltip
              contentStyle={{ 
                borderRadius: '16px', 
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                border: '1px solid rgba(255, 255, 255, 0.05)', 
                backdropFilter: 'blur(12px)',
                padding: '12px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)'
              }}
              cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1 }}
              itemStyle={{ color: '#818cf8', fontWeight: 'bold' }}
              labelStyle={{ color: '#94a3b8', marginBottom: '4px', fontSize: '10px', textTransform: 'uppercase' }}
              formatter={(value: number) => [`$ ${value.toLocaleString('es-CO')}`, 'Monto']}
              labelFormatter={(label) => `Día ${label} de Junio`}
            />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="#4338ca"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorSpent)"
              animationDuration={2000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="flex justify-between mt-4">
        <span className="text-[8px] text-slate-600 font-bold uppercase tracking-widest">Actualizado hoy</span>
        <span className="text-[8px] text-slate-600 font-bold uppercase tracking-widest">COP</span>
      </div>
    </motion.div>
  );
}
