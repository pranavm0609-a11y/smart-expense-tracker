import React, { useState, useEffect } from 'react';
import { X, Sparkles, Loader2 } from 'lucide-react';
import api from '../utils/api';
import { toast as hotToast } from 'react-hot-toast';

const TransactionModal = ({ isOpen, onClose, onSubmit, transaction = null }) => {
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('Food');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState('monthly');

  const categories = [
    'Food',
    'Shopping',
    'Travel',
    'Bills',
    'Entertainment',
    'Healthcare',
    'Education',
    'Other',
  ];

  // Sync state if editing a transaction
  useEffect(() => {
    if (transaction) {
      setType(transaction.type);
      setCategory(transaction.category);
      setAmount(transaction.amount.toString());
      setDate(new Date(transaction.date).toISOString().split('T')[0]);
      setNotes(transaction.notes || '');
      setIsRecurring(false);
    } else {
      setType('expense');
      setCategory('Food');
      setAmount('');
      setDate(new Date().toISOString().split('T')[0]);
      setNotes('');
      setIsRecurring(false);
      setFrequency('monthly');
    }
  }, [transaction, isOpen]);

  if (!isOpen) return null;

  const handleAutoCategorize = async () => {
    if (!notes.trim()) {
      hotToast.error('Please enter a note/description first (e.g., "Starbucks coffee")');
      return;
    }

    setAiLoading(true);
    try {
      const { data } = await api.post('/ai/categorize', { notes });
      setCategory(data.category);
      hotToast.success(`AI categorized as: ${data.category}`, {
        icon: '🪄',
      });
    } catch (error) {
      console.error(error);
      hotToast.error('AI categorization failed. Please select manually.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!amount || isNaN(amount) || parseFloat(amount) <= 0) {
      hotToast.error('Please enter a valid positive amount');
      return;
    }
    if (!date) {
      hotToast.error('Please select a date');
      return;
    }
    if (!category) {
      hotToast.error('Please select a category');
      return;
    }

    const payload = {
      type,
      category,
      amount: parseFloat(amount),
      date,
      notes,
      isRecurring,
      frequency,
    };

    onSubmit(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 shadow-xl transition-all p-6">
        {/* Header */}
        <div className="flex justify-between items-center pb-4 mb-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
            {transaction ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType('expense')}
                className={`py-2.5 rounded-xl border text-sm font-semibold transition-all duration-200 ${
                  type === 'expense'
                    ? 'bg-rose-50 border-rose-200 text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-400 shadow-sm'
                    : 'bg-white border-slate-200 dark:bg-[#1e293b] dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setType('income')}
                className={`py-2.5 rounded-xl border text-sm font-semibold transition-all duration-200 ${
                  type === 'income'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-400 shadow-sm'
                    : 'bg-white border-slate-200 dark:bg-[#1e293b] dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                Income
              </button>
            </div>
          </div>

          {/* Notes/Description */}
          <div>
            <label htmlFor="notesInput" className="flex justify-between items-center text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              <span>Notes / Description</span>
              <button
                type="button"
                onClick={handleAutoCategorize}
                disabled={aiLoading}
                className="flex items-center text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 px-2 py-0.5 rounded-md hover:bg-emerald-100 dark:hover:bg-emerald-900/20 transition-all font-bold"
              >
                {aiLoading ? (
                  <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3 mr-1" />
                )}
                Auto-Categorize
              </button>
            </label>
            <input
              id="notesInput"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Dinner at Olive Garden, Starbucks coffee, Uber ride"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Amount */}
            <div>
              <label htmlFor="amountInput" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
                Amount ($)
              </label>
              <input
                id="amountInput"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>

            {/* Date */}
            <div>
              <label htmlFor="dateInput" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
                Date
              </label>
              <input
                id="dateInput"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label htmlFor="categorySelect" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              Category
            </label>
            <select
              id="categorySelect"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Recurring Options */}
          {!transaction && (
            <div className="p-3.5 bg-slate-50 dark:bg-slate-900/30 rounded-xl border border-slate-200/50 dark:border-slate-800/60 space-y-3">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isRecurringCheck"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500/20 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="isRecurringCheck" className="text-xs font-bold text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                  Make this transaction recurring
                </label>
              </div>

              {isRecurring && (
                <div className="animate-[fadeIn_0.15s_ease-out]">
                  <label htmlFor="frequencySelect" className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                    Repeat Frequency
                  </label>
                  <select
                    id="frequencySelect"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  >
                    <option value="daily">Every Day</option>
                    <option value="weekly">Every Week</option>
                    <option value="monthly">Every Month</option>
                  </select>
                </div>
              )}
            </div>
          )}

          {/* Footer Controls */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20 transition-all duration-200"
            >
              {transaction ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransactionModal;
