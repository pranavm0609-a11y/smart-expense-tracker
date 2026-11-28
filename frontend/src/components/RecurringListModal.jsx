import React, { useState, useEffect } from 'react';
import { X, Trash2, ToggleLeft, ToggleRight, Calendar, AlertCircle } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const RecurringListModal = ({ isOpen, onClose, onRefreshData }) => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/recurring');
      setTemplates(data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load recurring templates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchTemplates();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleToggleActive = async (id, currentStatus) => {
    try {
      await api.put(`/recurring/${id}`, { isActive: !currentStatus });
      toast.success(`Recurring transaction ${!currentStatus ? 'activated' : 'paused'}`);
      fetchTemplates();
      if (onRefreshData) onRefreshData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update recurring status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this recurring transaction template?')) return;
    try {
      await api.delete(`/recurring/${id}`);
      toast.success('Template removed');
      fetchTemplates();
      if (onRefreshData) onRefreshData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete template');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl p-6 relative overflow-hidden flex flex-col max-h-[85vh] animate-[fadeIn_0.2s_ease-out]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-2">
          Recurring Transactions
        </h3>
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-6 font-medium">
          Manage your scheduled automated income and expenses.
        </p>

        {loading ? (
          <div className="flex-1 flex items-center justify-center py-20">
            <div className="spinner"></div>
          </div>
        ) : templates.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-12 text-center text-slate-400 dark:text-slate-500">
            <AlertCircle className="w-10 h-10 mb-3 text-slate-300 dark:text-slate-600" />
            <p className="text-sm font-semibold">No recurring templates set up.</p>
            <p className="text-xs mt-1 max-w-xs">You can make any new transaction recurring inside the Add Transaction form.</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {templates.map((t) => (
              <div 
                key={t._id} 
                className={`p-4 rounded-xl border flex items-center justify-between transition-colors ${
                  t.isActive 
                    ? 'bg-slate-50/50 dark:bg-slate-900/10 border-slate-200/60 dark:border-slate-700/60' 
                    : 'bg-slate-50/20 dark:bg-slate-900/5 border-slate-100 dark:border-slate-800 opacity-60'
                }`}
              >
                <div className="flex-1 min-w-0 pr-4">
                  <div className="flex items-center space-x-2.5">
                    <span 
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                        t.type === 'income' 
                          ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' 
                          : 'bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-rose-450'
                      }`}
                    >
                      {t.frequency} {t.type}
                    </span>
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-500">{t.category}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-150 mt-1.5 truncate">
                    {t.notes || 'No description'}
                  </h4>
                  <div className="flex items-center space-x-1.5 text-[10px] font-semibold text-slate-400 mt-1">
                    <Calendar className="w-3 h-3" />
                    <span>Next: {new Date(t.nextOccurrence).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                    ${t.amount.toFixed(2)}
                  </span>
                  
                  <div className="flex items-center space-x-2 border-l border-slate-100 dark:border-slate-750 pl-3">
                    <button
                      onClick={() => handleToggleActive(t._id, t.isActive)}
                      className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 transition-colors"
                      title={t.isActive ? 'Pause recurring template' : 'Activate recurring template'}
                    >
                      {t.isActive ? (
                        <ToggleRight className="w-6 h-6 text-emerald-500" />
                      ) : (
                        <ToggleLeft className="w-6 h-6 text-slate-400" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDelete(t._id)}
                      className="p-1.5 rounded-lg border border-red-50 hover:bg-red-50 hover:text-red-650 dark:border-red-950/20 dark:hover:bg-red-950/20 text-red-500 transition-colors"
                      title="Delete template"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-700/60 mt-6 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-350 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecurringListModal;
