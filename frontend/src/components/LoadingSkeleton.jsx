import React from 'react';

export const CardSkeleton = () => (
  <div className="animate-pulse bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
    <div className="flex justify-between items-center mb-4">
      <div className="h-4 w-24 bg-slate-200 dark:bg-slate-700 rounded"></div>
      <div className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
    </div>
    <div className="h-8 w-32 bg-slate-200 dark:bg-slate-700 rounded mb-2"></div>
    <div className="h-3 w-40 bg-slate-200 dark:bg-slate-700 rounded"></div>
  </div>
);

export const ChartSkeleton = () => (
  <div className="animate-pulse bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm h-[350px] flex flex-col justify-between">
    <div className="h-5 w-48 bg-slate-200 dark:bg-slate-700 rounded mb-6"></div>
    <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-4"></div>
    <div className="flex justify-between px-2">
      <div className="h-3 w-10 bg-slate-200 dark:bg-slate-700 rounded"></div>
      <div className="h-3 w-10 bg-slate-200 dark:bg-slate-700 rounded"></div>
      <div className="h-3 w-10 bg-slate-200 dark:bg-slate-700 rounded"></div>
      <div className="h-3 w-10 bg-slate-200 dark:bg-slate-700 rounded"></div>
    </div>
  </div>
);

export const TableSkeleton = () => (
  <div className="animate-pulse bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
    <div className="h-5 w-36 bg-slate-200 dark:bg-slate-700 rounded mb-6"></div>
    <div className="space-y-4">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
            <div>
              <div className="h-4 w-28 bg-slate-200 dark:bg-slate-700 rounded mb-2"></div>
              <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded"></div>
            </div>
          </div>
          <div className="h-5 w-20 bg-slate-200 dark:bg-slate-700 rounded"></div>
        </div>
      ))}
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <ChartSkeleton />
      </div>
      <div>
        <TableSkeleton />
      </div>
    </div>
  </div>
);
