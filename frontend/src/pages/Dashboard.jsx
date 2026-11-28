import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import DashboardCard from '../components/DashboardCard';
import ChartsSection from '../components/ChartsSection';
import TransactionModal from '../components/TransactionModal';
import BudgetModal from '../components/BudgetModal';
import GoalModal from '../components/GoalModal';
import GoalAllocationModal from '../components/GoalAllocationModal';
import RecurringListModal from '../components/RecurringListModal';
import { DashboardSkeleton } from '../components/LoadingSkeleton';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  PlusCircle, 
  Edit3, 
  Trash2, 
  Calendar,
  Sparkles,
  ChevronRight,
  Target,
  PiggyBank,
  Percent,
  History,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  
  // Financial State
  const [stats, setStats] = useState({
    summary: { totalIncome: 0, totalExpenses: 0, balance: 0 },
    categoryStats: [],
    monthlyTrends: [],
  });
  const [budgetLimit, setBudgetLimit] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [goals, setGoals] = useState([]);
  
  // Modals Toggle
  const [transactionModalOpen, setTransactionModalOpen] = useState(false);
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // Goal & Recurring states
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [goalAllocationModalOpen, setGoalAllocationModalOpen] = useState(false);
  const [recurringModalOpen, setRecurringModalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);

  const currentMonthStr = new Date().toISOString().slice(0, 7); // format: YYYY-MM

  const fetchData = async () => {
    try {
      setLoading(true);
      // Run concurrent requests
      const [statsRes, budgetRes, txsRes, goalsRes] = await Promise.all([
        api.get('/transactions/stats'),
        api.get(`/budgets/${currentMonthStr}`),
        api.get('/transactions'),
        api.get('/goals'),
      ]);

      setStats(statsRes.data);
      setBudgetLimit(budgetRes.data.limit || 0);
      setRecentTransactions(txsRes.data.slice(0, 5));
      setGoals(goalsRes.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenAddTx = () => {
    setSelectedTransaction(null);
    setTransactionModalOpen(true);
  };

  const handleOpenEditTx = (tx) => {
    setSelectedTransaction(tx);
    setTransactionModalOpen(true);
  };

  const handleTransactionSubmit = async (payload) => {
    try {
      if (selectedTransaction) {
        // Edit Transaction
        await api.put(`/transactions/${selectedTransaction._id}`, payload);
        toast.success('Transaction updated successfully');
      } else {
        // Add Transaction
        await api.post('/transactions', payload);
        if (payload.isRecurring) {
          await api.post('/recurring', {
            type: payload.type,
            category: payload.category,
            amount: payload.amount,
            frequency: payload.frequency,
            notes: payload.notes,
            startDate: payload.date,
          });
          toast.success('Recurring transaction scheduled');
        } else {
          toast.success('Transaction added successfully');
        }
      }
      setTransactionModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to save transaction');
    }
  };

  const handleDeleteTransaction = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      toast.success('Transaction deleted');
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete transaction');
    }
  };

  const handleOpenAddGoal = () => {
    setSelectedGoal(null);
    setGoalModalOpen(true);
  };

  const handleOpenEditGoal = (goal) => {
    setSelectedGoal(goal);
    setGoalModalOpen(true);
  };

  const handleOpenAllocateGoal = (goal) => {
    setSelectedGoal(goal);
    setGoalAllocationModalOpen(true);
  };

  const handleGoalSubmit = async (payload) => {
    try {
      if (selectedGoal) {
        await api.put(`/goals/${selectedGoal._id}`, payload);
        toast.success('Savings goal updated successfully');
      } else {
        await api.post('/goals', payload);
        toast.success('Savings goal created successfully');
      }
      setGoalModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to save savings goal');
    }
  };

  const handleGoalDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this savings goal?')) return;
    try {
      await api.delete(`/goals/${id}`);
      toast.success('Savings goal removed');
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete savings goal');
    }
  };

  const handleGoalAllocate = async (id, amount) => {
    try {
      await api.post(`/goals/${id}/allocate`, { amount });
      toast.success('Funds successfully allocated to goal');
      setGoalAllocationModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to allocate funds');
    }
  };

  const handleBudgetSubmit = async (limit) => {
    try {
      await api.post('/budgets', { month: currentMonthStr, limit });
      setBudgetLimit(limit);
      setBudgetModalOpen(false);
      toast.success('Monthly budget updated');
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to save budget settings');
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  // Budget Progress math
  const budgetSpent = stats.summary.totalExpenses;
  const budgetPercent = budgetLimit > 0 ? Math.min((budgetSpent / budgetLimit) * 100, 100) : 0;
  const budgetRemaining = budgetLimit - budgetSpent;

  // Determine budget bar color based on percentage
  const getProgressBarColor = () => {
    if (budgetPercent >= 100) return 'bg-red-500';
    if (budgetPercent >= 85) return 'bg-orange-500';
    if (budgetPercent >= 70) return 'bg-yellow-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="space-y-8 animate-[fadeIn_0.3s_ease-out]">
      {/* Welcome Heading */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center space-y-4 md:space-y-0">
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
            Hi, {user?.name || 'User'}
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold mt-1">
            Here's your financial status overview.
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setRecurringModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white hover:bg-slate-50 dark:bg-[#1e293b] dark:hover:bg-slate-800 text-sm font-semibold transition-all duration-200 shadow-sm"
          >
            <History className="w-4 h-4 text-slate-400" />
            <span>Manage Recurring</span>
          </button>
          <button
            onClick={() => setBudgetModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white hover:bg-slate-50 dark:bg-[#1e293b] dark:hover:bg-slate-800 text-sm font-semibold transition-all duration-200 shadow-sm"
          >
            <span>Set Budget</span>
          </button>
          <button
            onClick={handleOpenAddTx}
            className="flex items-center space-x-2 px-4.5 py-2.5 rounded-xl text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 transition-all duration-200 shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20 text-sm font-semibold"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard
          title="Total Income"
          value={`$${stats.summary.totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtext="Total inflows recorded"
          icon={ArrowUpRight}
          type="income"
        />
        <DashboardCard
          title="Total Expenses"
          value={`$${stats.summary.totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtext="Total outflows recorded"
          icon={ArrowDownRight}
          type="expense"
        />
        <DashboardCard
          title="Remaining Balance"
          value={`$${stats.summary.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtext="Current cash reserve"
          icon={DollarSign}
          type="balance"
        />
        <DashboardCard
          title="Monthly Budget Limit"
          value={budgetLimit > 0 ? `$${budgetLimit.toLocaleString()}` : 'Not Set'}
          subtext="Spending limit target"
          icon={Calendar}
          type="budget"
        />
      </div>

      {/* Budget Goal Tracker */}
      {budgetLimit > 0 && (
        <div className="bg-white dark:bg-[#1e293b] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <div>
              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">Monthly Budget Progress</h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                You spent ${budgetSpent.toLocaleString(undefined, { maximumFractionDigits: 2 })} of your ${budgetLimit.toLocaleString()} budget
              </p>
            </div>
            <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
              {budgetPercent.toFixed(0)}%
            </span>
          </div>
          
          <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${getProgressBarColor()}`}
              style={{ width: `${budgetPercent}%` }}
            />
          </div>

          <div className="flex justify-between items-center mt-3 text-xs">
            {budgetRemaining >= 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                ✅ You have ${budgetRemaining.toLocaleString(undefined, { maximumFractionDigits: 2 })} remaining before exceeding limit
              </span>
            ) : (
              <span className="text-rose-600 dark:text-rose-400 font-bold">
                ⚠️ Over Budget limit by ${Math.abs(budgetRemaining).toLocaleString(undefined, { maximumFractionDigits: 2 })}!
              </span>
            )}
          </div>
        </div>
      )}

      {/* Savings Goals Section */}
      <div className="bg-white dark:bg-[#1e293b] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Savings Goals
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Track your savings progress for major goals
            </p>
          </div>
          <button
            onClick={handleOpenAddGoal}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl border border-emerald-500/20 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50/30 dark:bg-emerald-950/10 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>New Goal</span>
          </button>
        </div>

        {goals.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs">
            No savings goals established yet. Click "New Goal" to get started!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {goals.map((goal) => {
              const pct = goal.targetAmount > 0 ? Math.min((goal.currentAmount / goal.targetAmount) * 100, 100) : 0;
              const daysLeft = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));
              return (
                <div key={goal._id} className="p-4 rounded-xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/10 flex flex-col space-y-3.5 relative">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate pr-6">
                        {goal.title}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                        {daysLeft > 0 ? `⏰ ${daysLeft} days remaining` : daysLeft === 0 ? '⏰ Due today!' : '⚠️ Overdue'}
                      </p>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => handleOpenEditGoal(goal)}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="Edit goal"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleGoalDelete(goal._id)}
                        className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                        title="Delete goal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-500 dark:text-slate-400">
                        ${goal.currentAmount.toLocaleString()} / ${goal.targetAmount.toLocaleString()}
                      </span>
                      <span className="text-emerald-500 font-bold">
                        {pct.toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                      <div 
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex justify-between items-center">
                    <span className="text-[10px] font-semibold text-slate-400">
                      Target: {new Date(goal.deadline).toLocaleDateString()}
                    </span>
                    <button
                      onClick={() => handleOpenAllocateGoal(goal)}
                      className="flex items-center space-x-1 px-2.5 py-1 text-[10px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
                    >
                      <PiggyBank className="w-3.5 h-3.5" />
                      <span>Deposit</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Charts Section */}
      <ChartsSection 
        trendData={stats.monthlyTrends} 
        categoryData={stats.categoryStats} 
      />

      {/* Recent Transactions List */}
      <div className="bg-white dark:bg-[#1e293b] border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm p-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Recent Transactions
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Quick list of your latest transactions
            </p>
          </div>
          <Link
            to="/transactions"
            className="flex items-center space-x-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            <span>View All History</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs">
            No transactions found. Click "Add Transaction" to start tracking!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Notes</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3 text-right">Amount</th>
                  <th className="pb-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {recentTransactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="py-3.5 text-slate-500 dark:text-slate-400 text-xs">
                      {new Date(tx.date).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                      {tx.notes || '-'}
                    </td>
                    <td className="py-3.5">
                      <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        tx.category === 'Food' ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-450' :
                        tx.category === 'Shopping' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400' :
                        tx.category === 'Travel' ? 'bg-yellow-50 text-yellow-600 dark:bg-yellow-950/20 dark:text-yellow-400' :
                        tx.category === 'Bills' ? 'bg-purple-50 text-purple-600 dark:bg-purple-950/20 dark:text-purple-400' :
                        tx.category === 'Entertainment' ? 'bg-pink-50 text-pink-600 dark:bg-pink-950/20 dark:text-pink-400' :
                        tx.category === 'Healthcare' ? 'bg-teal-50 text-teal-600 dark:bg-teal-950/20 dark:text-teal-400' :
                        tx.category === 'Education' ? 'bg-orange-50 text-orange-600 dark:bg-orange-950/20 dark:text-orange-400' :
                        'bg-slate-550 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                      }`}>
                        {tx.category}
                      </span>
                    </td>
                    <td className={`py-3.5 text-right font-extrabold ${
                      tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}>
                      {tx.type === 'income' ? '+' : '-'}${tx.amount.toFixed(2)}
                    </td>
                    <td className="py-3.5 text-center">
                      <div className="flex justify-center items-center space-x-2">
                        <button
                          onClick={() => handleOpenEditTx(tx)}
                          className="p-1.5 rounded-lg border border-slate-100 hover:bg-slate-100 hover:text-slate-800 dark:border-slate-800 dark:hover:bg-slate-800 text-slate-400"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteTransaction(tx._id)}
                          className="p-1.5 rounded-lg border border-red-50 hover:bg-red-50 hover:text-red-600 dark:border-red-950/20 dark:hover:bg-red-950/20 text-red-550"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Transaction Add/Edit Modal */}
      <TransactionModal
        isOpen={transactionModalOpen}
        onClose={() => setTransactionModalOpen(false)}
        onSubmit={handleTransactionSubmit}
        transaction={selectedTransaction}
      />

      {/* Budget configuration Modal */}
      <BudgetModal
        isOpen={budgetModalOpen}
        onClose={() => setBudgetModalOpen(false)}
        onSubmit={handleBudgetSubmit}
        initialLimit={budgetLimit}
        currentMonth={currentMonthStr}
      />

      {/* Savings Goal configuration Modal */}
      <GoalModal
        isOpen={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        onSubmit={handleGoalSubmit}
        selectedGoal={selectedGoal}
      />

      {/* Savings Goal allocation Modal */}
      <GoalAllocationModal
        isOpen={goalAllocationModalOpen}
        onClose={() => setGoalAllocationModalOpen(false)}
        onSubmit={handleGoalAllocate}
        goal={selectedGoal}
      />

      {/* Recurring Transaction list Modal */}
      <RecurringListModal
        isOpen={recurringModalOpen}
        onClose={() => setRecurringModalOpen(false)}
        onRefreshData={fetchData}
      />
    </div>
  );
};

export default Dashboard;
