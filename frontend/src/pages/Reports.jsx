import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { 
  Sparkles, 
  BrainCircuit, 
  TrendingDown, 
  TrendingUp, 
  DollarSign, 
  Calendar,
  Loader2,
  PieChart as PieIcon,
  HelpCircle
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  AreaChart,
  Area,
  BarChart,
  Bar
} from 'recharts';
import toast from 'react-hot-toast';

const Reports = () => {
  const { user } = useAuth();
  
  // Selection date
  const [selectedMonth, setSelectedMonth] = useState(() => {
    return new Date().toISOString().slice(0, 7); // format: YYYY-MM
  });

  // Data State
  const [summaryData, setSummaryData] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    categoryStats: [],
  });
  const [dailyTrend, setDailyTrend] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [aiSummary, setAiSummary] = useState('');
  const [aiTips, setAiTips] = useState('');
  const [isMocked, setIsMocked] = useState(false);

  // Loaders
  const [dataLoading, setDataLoading] = useState(true);
  const [aiSummaryLoading, setAiSummaryLoading] = useState(true);
  const [aiTipsLoading, setAiTipsLoading] = useState(true);

  const fetchMonthStats = async () => {
    try {
      setDataLoading(true);
      // Fetch all transactions for this month to compute client statistics
      const startDate = `${selectedMonth}-01`;
      // Calculate end date
      const [year, month] = selectedMonth.split('-');
      const lastDay = new Date(parseInt(year, 10), parseInt(month, 10), 0).getDate();
      const endDate = `${selectedMonth}-${lastDay}`;

      const [txsRes, statsRes] = await Promise.all([
        api.get('/transactions', { params: { startDate, endDate } }),
        api.get('/transactions/stats')
      ]);

      const txs = txsRes.data;
      setMonthlyTrends(statsRes.data.monthlyTrends || []);

      let totalIncome = 0;
      let totalExpenses = 0;
      const catMap = {};

      // Daily spend data structure
      const dailySpendData = [];
      for (let d = 1; d <= lastDay; d++) {
        const dayStr = String(d).padStart(2, '0');
        dailySpendData.push({
          day: `${month}/${dayStr}`,
          amount: 0,
        });
      }

      txs.forEach((t) => {
        if (t.type === 'income') {
          totalIncome += t.amount;
        } else {
          totalExpenses += t.amount;
          catMap[t.category] = (catMap[t.category] || 0) + t.amount;
          
          const dayVal = new Date(t.date).getDate();
          if (dayVal >= 1 && dayVal <= lastDay) {
            dailySpendData[dayVal - 1].amount = Number((dailySpendData[dayVal - 1].amount + t.amount).toFixed(2));
          }
        }
      });

      const categoryStats = Object.entries(catMap).map(([name, value]) => ({
        name,
        value,
      }));

      setSummaryData({
        totalIncome,
        totalExpenses,
        balance: totalIncome - totalExpenses,
        categoryStats,
      });

      setDailyTrend(dailySpendData);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load transaction data for report');
    } finally {
      setDataLoading(false);
    }
  };

  const fetchAiSummary = async () => {
    try {
      setAiSummaryLoading(true);
      const { data } = await api.get(`/ai/summary/${selectedMonth}`);
      setAiSummary(data.summary);
      setIsMocked(data.isMocked);
    } catch (err) {
      console.error(err);
      setAiSummary('Failed to generate AI Spending Summary.');
    } finally {
      setAiSummaryLoading(false);
    }
  };

  const fetchAiTips = async () => {
    try {
      setAiTipsLoading(true);
      const { data } = await api.get('/ai/saving-tips');
      setAiTips(data.tips);
    } catch (err) {
      console.error(err);
      setAiTips('Failed to load AI Saving recommendations.');
    } finally {
      setAiTipsLoading(false);
    }
  };

  useEffect(() => {
    fetchMonthStats();
    fetchAiSummary();
  }, [selectedMonth]);

  useEffect(() => {
    fetchAiTips();
  }, []);

  const CATEGORY_COLORS = {
    Food: '#f43f5e',
    Shopping: '#3b82f6',
    Travel: '#eab308',
    Bills: '#a855f7',
    Entertainment: '#ec4899',
    Healthcare: '#14b8a6',
    Education: '#f97316',
    Other: '#64748b',
  };

  const PieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 rounded-xl shadow-lg">
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
            {data.name}: ${data.value.toFixed(2)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            Financial Analysis & AI Insights
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold mt-1">
            Gemini-powered summaries and savings strategies
          </p>
        </div>

        <div className="flex items-center space-x-3 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 shadow-sm">
          <Calendar className="w-4 h-4 text-emerald-500" />
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="text-xs font-bold bg-transparent border-none outline-none text-slate-700 dark:text-slate-200 focus:ring-0 cursor-pointer"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Month breakdown stats & chart */}
        <div className="bg-white dark:bg-[#1e293b] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Month Breakdown
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Numerical analysis for {selectedMonth}
            </p>
          </div>

          {dataLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
              <span className="text-xs font-semibold text-slate-400 mt-2">Aggregating records...</span>
            </div>
          ) : (
            <>
              {/* Financial Metrics */}
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3.5 bg-slate-50 dark:bg-slate-900/30 rounded-xl border border-slate-200/30 dark:border-slate-800/30">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-lg">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Income</span>
                  </div>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    ${summaryData.totalIncome.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between items-center p-3.5 bg-slate-50 dark:bg-slate-900/30 rounded-xl border border-slate-200/30 dark:border-slate-800/30">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-lg">
                      <TrendingDown className="w-4 h-4" />
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Expenses</span>
                  </div>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    ${summaryData.totalExpenses.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between items-center p-3.5 bg-slate-50 dark:bg-slate-900/30 rounded-xl border border-slate-200/30 dark:border-slate-800/30">
                  <div className="flex items-center space-x-2">
                    <div className="p-2 bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 rounded-lg">
                      <DollarSign className="w-4 h-4" />
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">Balance</span>
                  </div>
                  <span className={`text-sm font-extrabold ${summaryData.balance >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                    ${summaryData.balance.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Mini Category Chart */}
              <div className="border-t border-slate-100 dark:border-slate-800/60 pt-6">
                <span className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block mb-4">
                  Expense Shares
                </span>
                
                {summaryData.categoryStats.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-400">
                    No expense records.
                  </div>
                ) : (
                  <>
                    <div className="h-[150px] w-full mb-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={summaryData.categoryStats}
                            cx="50%"
                            cy="50%"
                            innerRadius={45}
                            outerRadius={65}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {summaryData.categoryStats.map((entry, idx) => (
                              <Cell key={idx} fill={CATEGORY_COLORS[entry.name] || '#94a3b8'} />
                            ))}
                          </Pie>
                          <Tooltip content={<PieTooltip />} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                      {summaryData.categoryStats.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs font-semibold">
                          <div className="flex items-center space-x-2">
                            <span 
                              className="w-2.5 h-2.5 rounded-full" 
                              style={{ backgroundColor: CATEGORY_COLORS[item.name] || '#94a3b8' }} 
                            />
                            <span className="text-slate-500 dark:text-slate-400">{item.name}</span>
                          </div>
                          <span className="text-slate-800 dark:text-slate-200">
                            ${item.value.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right Side: AI Spending Analysis & Recommendations */}
        <div className="lg:col-span-2 space-y-6">
          {/* AI Monthly summary */}
          <div className="bg-white dark:bg-[#1e293b] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 opacity-[0.03] text-emerald-500">
              <BrainCircuit className="w-32 h-32" />
            </div>

            <div className="flex items-center space-x-2.5 mb-6">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl shadow-inner">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-700 dark:text-slate-300">
                  AI Spending Summary
                </h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                  Powered by Zenovise Wallet AI
                </p>
              </div>
            </div>

            {aiSummaryLoading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="w-7 h-7 animate-spin text-emerald-500 mb-2" />
                <span className="text-xs text-slate-400 font-semibold">Gemini AI is analyzing transactions...</span>
              </div>
            ) : (
              <div className="prose prose-slate dark:prose-invert text-xs text-slate-600 dark:text-slate-200 leading-relaxed font-sans select-text border border-emerald-500/10 dark:border-emerald-500/5 bg-emerald-50/5 dark:bg-emerald-950/5 rounded-2xl p-4.5">
                <div 
                  className="space-y-3"
                  dangerouslySetInnerHTML={{ __html: aiSummary.replace(/\n\n/g, '<br/><br/>').replace(/\n/g, '<br/>') }}
                />
              </div>
            )}
          </div>

          {/* AI Savings tips */}
          <div className="bg-white dark:bg-[#1e293b] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm relative overflow-hidden">
            <div className="flex items-center space-x-2.5 mb-6">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-xl shadow-inner">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-700 dark:text-slate-300">
                  AI Saving Advice
                </h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                  Behavioral Suggestions
                </p>
              </div>
            </div>

            {aiTipsLoading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="w-7 h-7 animate-spin text-indigo-500 mb-2" />
                <span className="text-xs text-slate-400 font-semibold">Generating recommendations...</span>
              </div>
            ) : (
              <div className="prose prose-slate dark:prose-invert text-xs text-slate-600 dark:text-slate-200 leading-relaxed font-sans select-text border border-indigo-500/10 dark:border-indigo-500/5 bg-indigo-50/5 dark:bg-[#1e293b]/10 rounded-2xl p-4.5">
                <div 
                  className="space-y-3"
                  dangerouslySetInnerHTML={{ __html: aiTips.replace(/\n\n/g, '<br/><br/>').replace(/\n/g, '<br/>') }}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Daily Cash Flow Area Chart */}
        <div className="bg-white dark:bg-[#1e293b] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Daily Expense Flow
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Day-by-day spending fluctuations for the selected month
            </p>
          </div>
          <div className="h-[250px] w-full mt-2">
            {dailyTrend.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No daily data to visualize.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dailySpendGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                  <XAxis dataKey="day" fontSize={9} stroke="#94a3b8" tickLine={false} />
                  <YAxis fontSize={9} stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-xl shadow-md text-xs">
                            <p className="font-bold text-slate-500">{payload[0].payload.day}</p>
                            <p className="font-extrabold text-rose-500 mt-0.5">${payload[0].value.toFixed(2)}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area type="monotone" dataKey="amount" name="Spent" stroke="#ef4444" fillOpacity={1} fill="url(#dailySpendGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Stacked Month-over-Month Bar Chart */}
        <div className="bg-white dark:bg-[#1e293b] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Month-over-Month Breakdown
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Comparison of Income vs Expenses over the last 6 months
            </p>
          </div>
          <div className="h-[250px] w-full mt-2">
            {monthlyTrends.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No monthly trend data.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                  <XAxis dataKey="month" fontSize={9} stroke="#94a3b8" tickLine={false} />
                  <YAxis fontSize={9} stroke="#94a3b8" tickLine={false} axisLine={false} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 rounded-xl shadow-md text-xs space-y-1">
                            <p className="font-bold text-slate-500">{payload[0].payload.month}</p>
                            <p className="font-extrabold text-emerald-500">Inflow: ${payload[0].value.toFixed(2)}</p>
                            <p className="font-extrabold text-rose-500">Outflow: ${payload[1].value.toFixed(2)}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend verticalAlign="top" height={32} iconType="circle" iconSize={6} wrapperStyle={{ fontSize: '10px', fontWeight: 600 }} />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expense" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
