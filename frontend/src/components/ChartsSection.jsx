import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';
import { useTheme } from '../context/ThemeContext';

const ChartsSection = ({ trendData = [], categoryData = [] }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  // Category Color Palette
  const CATEGORY_COLORS = {
    Food: '#f43f5e',         // rose-500
    Shopping: '#3b82f6',     // blue-500
    Travel: '#eab308',       // yellow-500
    Bills: '#a855f7',        // purple-500
    Entertainment: '#ec4899',// pink-500
    Healthcare: '#14b8a6',   // teal-500
    Education: '#f97316',    // orange-500
    Other: '#64748b',        // slate-500
  };

  const getCategoryColor = (name) => CATEGORY_COLORS[name] || '#94a3b8';

  // Custom tooltips for premium styling
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white/95 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-700 p-3 rounded-xl shadow-lg backdrop-blur-md">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">{label}</p>
          {payload.map((item, idx) => (
            <p key={idx} className="text-sm font-bold" style={{ color: item.color || item.fill }}>
              {item.name}: ${item.value.toFixed(2)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const PieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white/95 dark:bg-slate-800/95 border border-slate-200 dark:border-slate-700 p-3 rounded-xl shadow-lg backdrop-blur-md">
          <p className="text-sm font-bold" style={{ color: data.payload.fill }}>
            {data.name}: ${data.value.toFixed(2)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Spending Trend Line/Area Chart */}
      <div className="lg:col-span-2 bg-white dark:bg-[#1e293b] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-6">
          Income vs Expense Trend
        </h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#334155' : '#f1f5f9'} />
              <XAxis 
                dataKey="month" 
                stroke={isDark ? '#64748b' : '#94a3b8'} 
                fontSize={11}
                tickLine={false}
              />
              <YAxis 
                stroke={isDark ? '#64748b' : '#94a3b8'} 
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="top" 
                height={36} 
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: '12px', fontWeight: 500 }}
              />
              <Area 
                name="Income" 
                type="monotone" 
                dataKey="income" 
                stroke="#10b981" 
                fillOpacity={1} 
                fill="url(#colorIncome)" 
                strokeWidth={2}
              />
              <Area 
                name="Expense" 
                type="monotone" 
                dataKey="expense" 
                stroke="#ef4444" 
                fillOpacity={1} 
                fill="url(#colorExpense)" 
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Expenses Pie Chart */}
      <div className="bg-white dark:bg-[#1e293b] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-6">
          Category Spending
        </h3>
        <div className="h-[250px] w-full flex-1 relative flex items-center justify-center">
          {categoryData.length === 0 ? (
            <div className="text-center text-xs text-slate-400 dark:text-slate-500">
              No expense data recorded.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={getCategoryColor(entry.name)} />
                  ))}
                </Pie>
                <Tooltip content={<PieTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        
        {/* Category Legend list */}
        {categoryData.length > 0 && (
          <div className="grid grid-cols-2 gap-2 mt-4 max-h-[90px] overflow-y-auto pt-2 border-t border-slate-100 dark:border-slate-800">
            {categoryData.map((entry, index) => (
              <div key={index} className="flex items-center space-x-2">
                <span 
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0" 
                  style={{ backgroundColor: getCategoryColor(entry.name) }} 
                />
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 truncate">
                  {entry.name}: <span className="font-semibold text-slate-800 dark:text-slate-200">${entry.value.toFixed(0)}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChartsSection;
