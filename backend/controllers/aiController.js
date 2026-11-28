import { GoogleGenerativeAI } from '@google/generative-ai';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';

// Initialize Gemini Client safely
let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// Helper to check if AI is configured
const isAiConfigured = () => !!genAI;

// @desc    Automatically categorize a transaction based on notes/description
// @route   POST /api/ai/categorize
// @access  Private
export const categorizeExpense = async (req, res, next) => {
  const { notes } = req.body;

  if (!notes || notes.trim() === '') {
    return res.status(400).json({ message: 'Transaction notes are required' });
  }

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

  try {
    if (isAiConfigured()) {
      try {
        const model = genAI.getGenerativeModel({
          model: 'gemini-1.5-flash',
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                category: {
                  type: 'STRING',
                  enum: categories,
                },
              },
              required: ['category'],
            },
          },
        });
        const prompt = `Categorize the following transaction description into exactly one of these categories: ${categories.join(', ')}.
Description: "${notes}"`;
        const result = await model.generateContent(prompt);
        const data = JSON.parse(result.response.text());
        const matchedCategory = data.category || 'Other';
        return res.json({ category: matchedCategory, source: 'AI' });
      } catch (aiErr) {
        console.warn('Gemini API Error in categorizeExpense, falling back to heuristics:', aiErr.message);
      }
    }

    // Heuristic Fallback
    const noteLower = notes.toLowerCase();
    let category = 'Other';

    if (
      noteLower.includes('starbucks') ||
      noteLower.includes('food') ||
      noteLower.includes('restaurant') ||
      noteLower.includes('mcdonald') ||
      noteLower.includes('pizza') ||
      noteLower.includes('cafe') ||
      noteLower.includes('dinner') ||
      noteLower.includes('lunch') ||
      noteLower.includes('grocery') ||
      noteLower.includes('supermarket') ||
      noteLower.includes('coffee')
    ) {
      category = 'Food';
    } else if (
      noteLower.includes('uber') ||
      noteLower.includes('lyft') ||
      noteLower.includes('taxi') ||
      noteLower.includes('flight') ||
      noteLower.includes('train') ||
      noteLower.includes('bus') ||
      noteLower.includes('fuel') ||
      noteLower.includes('gas') ||
      noteLower.includes('metro') ||
      noteLower.includes('travel')
    ) {
      category = 'Travel';
    } else if (
      noteLower.includes('rent') ||
      noteLower.includes('electricity') ||
      noteLower.includes('water') ||
      noteLower.includes('internet') ||
      noteLower.includes('phone') ||
      noteLower.includes('subscription') ||
      noteLower.includes('netflix') ||
      noteLower.includes('spotify') ||
      noteLower.includes('bill')
    ) {
      category = 'Bills';
    } else if (
      noteLower.includes('amazon') ||
      noteLower.includes('walmart') ||
      noteLower.includes('clothe') ||
      noteLower.includes('shoes') ||
      noteLower.includes('store') ||
      noteLower.includes('mall') ||
      noteLower.includes('shopping') ||
      noteLower.includes('buy')
    ) {
      category = 'Shopping';
    } else if (
      noteLower.includes('movie') ||
      noteLower.includes('game') ||
      noteLower.includes('concert') ||
      noteLower.includes('bar') ||
      noteLower.includes('club') ||
      noteLower.includes('ticket') ||
      noteLower.includes('party') ||
      noteLower.includes('entertainment')
    ) {
      category = 'Entertainment';
    } else if (
      noteLower.includes('doctor') ||
      noteLower.includes('hospital') ||
      noteLower.includes('medicine') ||
      noteLower.includes('pharmacy') ||
      noteLower.includes('clinic') ||
      noteLower.includes('dentist') ||
      noteLower.includes('health')
    ) {
      category = 'Healthcare';
    } else if (
      noteLower.includes('tuition') ||
      noteLower.includes('book') ||
      noteLower.includes('course') ||
      noteLower.includes('school') ||
      noteLower.includes('college') ||
      noteLower.includes('university') ||
      noteLower.includes('education') ||
      noteLower.includes('class')
    ) {
      category = 'Education';
    }

    res.json({ category, source: 'Rule Heuristics (Configure GEMINI_API_KEY in .env for AI)' });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate a spending summary for the current month
// @route   GET /api/ai/summary/:month
// @access  Private
export const getSpendingSummary = async (req, res, next) => {
  const { month } = req.params; // format: YYYY-MM
  const userId = req.user._id;

  try {
    const startDate = new Date(`${month}-01T00:00:00`);
    const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0, 23, 59, 59);

    const transactions = await Transaction.find({
      userId,
      date: { $gte: startDate, $lte: endDate },
    }).sort({ date: 1 });

    const budget = await Budget.findOne({ userId, month });
    const limit = budget ? budget.limit : 0;

    let incomeTotal = 0;
    let expenseTotal = 0;
    const categoryTotals = {};

    transactions.forEach((tx) => {
      if (tx.type === 'income') {
        incomeTotal += tx.amount;
      } else {
        expenseTotal += tx.amount;
        categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
      }
    });

    const categoriesBreakdown = Object.entries(categoryTotals)
      .map(([cat, amt]) => `${cat}: $${amt.toFixed(2)}`)
      .join(', ');

    if (transactions.length === 0) {
      return res.json({
        summary: "No transactions found for this month. Start logging your income and expenses to receive AI spending insights!",
        isMocked: !isAiConfigured(),
      });
    }

    const dataPrompt = `
      Current Month: ${month}
      Total Income: $${incomeTotal.toFixed(2)}
      Total Expenses: $${expenseTotal.toFixed(2)}
      Net Remaining: $${(incomeTotal - expenseTotal).toFixed(2)}
      Budget Limit Set: $${limit ? limit.toFixed(2) : 'No budget set'}
      Category-wise Expenses: ${categoriesBreakdown || 'None'}
      Transactions List Detail (First 15):
      ${transactions.slice(0, 15).map((t) => `- ${t.date.toISOString().split('T')[0]}: ${t.type.toUpperCase()} $${t.amount.toFixed(2)} in ${t.category} (${t.notes || 'No description'})`).join('\n')}
    `;

    if (isAiConfigured()) {
      try {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const prompt = `You are a professional financial advisor. Analyze the following monthly transaction data and budget settings of the user. Provide a clear, natural, and highly actionable analysis of their spending habits, highlighting where they spent the most, how close they are to their budget, and feedback on their current financial health.
Format the output as clean markdown, utilizing bullet points and bold highlights. Keep it concise (under 250 words).

Transaction Data:
${dataPrompt}`;

        const result = await model.generateContent(prompt);
        return res.json({ summary: result.response.text(), isMocked: false });
      } catch (aiErr) {
        console.warn('Gemini API Error in getSpendingSummary, falling back to simulation:', aiErr.message);
      }
    }

    // Fallback simulation report
    let summaryText = `### Monthly Spending Report (Simulation Mode)

You spent a total of **$${expenseTotal.toFixed(2)}** this month, compared to an income of **$${incomeTotal.toFixed(2)}**.
`;

    if (limit > 0) {
      const percentUsed = (expenseTotal / limit) * 100;
      if (expenseTotal > limit) {
        summaryText += `\n⚠️ **Budget Alert:** You have exceeded your monthly budget of **$${limit.toFixed(2)}** by **$${(expenseTotal - limit).toFixed(2)}** (${percentUsed.toFixed(0)}% spent).`;
      } else {
        summaryText += `\n✅ **Budget Status:** You have utilized **${percentUsed.toFixed(0)}%** of your monthly budget of **$${limit.toFixed(2)}**, leaving **$${(limit - expenseTotal).toFixed(2)}** remaining.`;
      }
    } else {
      summaryText += `\n💡 **Tip:** Setting a monthly budget target helps keep spending in check. Try setting one in the dashboard!`;
    }

    const sortedCats = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
    if (sortedCats.length > 0) {
      summaryText += `\n\n**Top Categories:**\n1. **${sortedCats[0][0]}** was your highest expense category, totaling **$${sortedCats[0][1].toFixed(2)}**.`;
      if (sortedCats.length > 1) {
        summaryText += `\n2. **${sortedCats[1][0]}** was the second highest at **$${sortedCats[1][1].toFixed(2)}**.`;
      }
    }

    summaryText += `\n\n*Configure the \`GEMINI_API_KEY\` in your server configuration to enable advanced, conversational AI-generated advice.*`;

    res.json({ summary: summaryText, isMocked: true });
  } catch (error) {
    next(error);
  }
};

// @desc    Suggest savings tips based on historical records
// @route   GET /api/ai/saving-tips
// @access  Private
export const getSavingTips = async (req, res, next) => {
  const userId = req.user._id;

  try {
    // Look at last 90 days of transactions
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const transactions = await Transaction.find({
      userId,
      date: { $gte: ninetyDaysAgo },
    });

    let expenseTotal = 0;
    const categoryTotals = {};

    transactions.forEach((tx) => {
      if (tx.type === 'expense') {
        expenseTotal += tx.amount;
        categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
      }
    });

    if (transactions.length === 0) {
      return res.json({
        tips: "To generate personalized savings suggestions, please log your expense transactions.",
        isMocked: !isAiConfigured(),
      });
    }

    const categoriesBreakdown = Object.entries(categoryTotals)
      .map(([cat, amt]) => `${cat}: $${amt.toFixed(2)}`)
      .join(', ');

    if (isAiConfigured()) {
      try {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const prompt = `You are an expert personal finance coach. Analyze the user's spending data over the last 90 days. Provide 3-4 specific, actionable, and encouraging recommendations on how they can reduce expenses, target specific categories, or change behaviors based on their actual spending patterns.
Format as markdown bullet points.

Total Spending: $${expenseTotal.toFixed(2)}
Categories Breakdown: ${categoriesBreakdown}`;

        const result = await model.generateContent(prompt);
        return res.json({ tips: result.response.text(), isMocked: false });
      } catch (aiErr) {
        console.warn('Gemini API Error in getSavingTips, falling back to simulation:', aiErr.message);
      }
    }

    // Heuristic tips
    const sortedCats = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);
    let tipsText = `### Personalized Saving Suggestions (Simulation Mode)\n\nBased on your recent spending habits, here are ways to save:\n\n`;

    if (sortedCats.length > 0) {
      const topCat = sortedCats[0][0];
      if (topCat === 'Food') {
        tipsText += `- 🍳 **Meal prep challenge:** You spent a significant amount on **Food** recently ($${sortedCats[0][1].toFixed(2)}). Cutting dining out by just 25% and planning meals at home can save you a substantial sum monthly.\n`;
      } else if (topCat === 'Shopping') {
        tipsText += `- ⏱️ **The 48-Hour Rule:** Your highest category was **Shopping** ($${sortedCats[0][1].toFixed(2)}). Next time you add an item to your cart, wait 48 hours to decide if it is a true need. This curbs impulsive purchases.\n`;
      } else if (topCat === 'Bills') {
        tipsText += `- 🔄 **Audit Subscriptions:** Recurring bills and subscriptions are your largest category ($${sortedCats[0][1].toFixed(2)}). Review bank statements to cancel any unused utilities, streaming channels, or memberships.\n`;
      } else {
        tipsText += `- 📉 **Monitor ${topCat}:** You spent **$${sortedCats[0][1].toFixed(2)}** on **${topCat}**. Try setting a weekly sub-limit for this category to track and restrain discretionary spending.\n`;
      }
    }

    tipsText += `- 🐷 **Automate Savings:** Move 10% of your income into a savings account immediately upon deposit. Pay yourself first before covering expenses.\n`;
    tipsText += `- 💡 **Track Minor Expenses:** Small daily purchases add up quickly. Set alerts to keep track of transactions under $15.`;
    tipsText += `\n\n*Configure the \`GEMINI_API_KEY\` in your backend \`.env\` to unlock customized intelligence insights.*`;

    res.json({ tips: tipsText, isMocked: true });
  } catch (error) {
    next(error);
  }
};

// @desc    Answer questions in chatbot interface about spending habits
// @route   POST /api/ai/chat
// @access  Private
export const chatWithFinances = async (req, res, next) => {
  const { message, chatHistory } = req.body;
  const userId = req.user._id;

  if (!message || message.trim() === '') {
    return res.status(400).json({ message: 'Message is required' });
  }

  try {
    // Fetch last 60 days of transactions for context
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

    const transactions = await Transaction.find({
      userId,
      date: { $gte: sixtyDaysAgo },
    }).sort({ date: -1 });

    const budgets = await Budget.find({ userId }).sort({ month: -1 }).limit(3);

    // Prepare context summarizing financial status
    let incomeSum = 0;
    let expenseSum = 0;
    const catSum = {};
    const recentTxList = [];

    transactions.forEach((tx, idx) => {
      if (tx.type === 'income') {
        incomeSum += tx.amount;
      } else {
        expenseSum += tx.amount;
        catSum[tx.category] = (catSum[tx.category] || 0) + tx.amount;
      }
      
      // Include details for recent 20 transactions
      if (idx < 20) {
        recentTxList.push(
          `${tx.date.toISOString().split('T')[0]}: ${tx.type.toUpperCase()} $${tx.amount.toFixed(2)} in ${tx.category} - Note: "${tx.notes || 'N/A'}"`
        );
      }
    });

    const statsContext = `
      User Name: ${req.user.name}
      60-Day Financial Overview:
      - Total Inflow (Income): $${incomeSum.toFixed(2)}
      - Total Outflow (Expenses): $${expenseSum.toFixed(2)}
      - Net Balance: $${(incomeSum - expenseSum).toFixed(2)}
      - Budget Limits: ${budgets.map((b) => `${b.month}: $${b.limit}`).join(', ') || 'No budgets configured'}
      - Expenses by Category: ${Object.entries(catSum).map(([k, v]) => `${k}: $${v.toFixed(2)}`).join(', ')}
      - Top 20 Recent Transactions:
      ${recentTxList.join('\n')}
    `;

    if (isAiConfigured()) {
      try {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        // Compile conversation structure
        const systemInstruction = `You are a Smart Expense Tracker Assistant named "Zenovise Wallet AI".
Your purpose is to answer the user's questions about their budget, transactions, and savings recommendations based on the financial database context provided.
Be concise, polite, encouraging, and clear.
Use dollar signs for currency.
If the question is completely unrelated to personal finance or their transactions, politely steer the topic back to their budget or spending habits.
Keep responses brief (max 3 short paragraphs).`;

        const prompt = `${systemInstruction}

Here is the user's financial record context for the last 60 days:
${statsContext}

Chat History (Recent turn):
${chatHistory ? chatHistory.map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.text}`).join('\n') : ''}

User's new question: "${message}"

Your response:`;

        const result = await model.generateContent(prompt);
        return res.json({ reply: result.response.text(), isMocked: false });
      } catch (aiErr) {
        console.warn('Gemini API Error in chatWithFinances, falling back to heuristics:', aiErr.message);
      }
    }

    // Fallback chatbot engine based on matches
    const text = message.toLowerCase();
    let reply = '';

    if (text.includes('spend') || text.includes('expense') || text.includes('cost')) {
      const sorted = Object.entries(catSum).sort((a, b) => b[1] - a[1]);
      if (sorted.length > 0) {
        reply = `Hi ${req.user.name}! In the last 60 days, you spent the most on **${sorted[0][0]}** ($${sorted[0][1].toFixed(2)}), followed by **${sorted[1] ? sorted[1][0] : 'N/A'}** ($${sorted[1] ? sorted[1][1].toFixed(2) : '0.00'}). In total, your outflows were **$${expenseSum.toFixed(2)}**.`;
      } else {
        reply = `You have not recorded any expense transactions in the last 60 days. Once you add some transactions, I'll analyze them for you!`;
      }
    } else if (text.includes('income') || text.includes('earn') || text.includes('salary')) {
      reply = `You logged a total income of **$${incomeSum.toFixed(2)}** in the last 60 days. Make sure to keep recording your incomes to see your cash flow!`;
    } else if (text.includes('balance') || text.includes('left') || text.includes('save') || text.includes('saving') || text.includes('remain')) {
      const balance = incomeSum - expenseSum;
      reply = `Your current balance (income minus expenses) over the last 60 days is **$${balance.toFixed(2)}**. ${
        balance > 0 ? "You're in the green! Keep it up." : "You've spent more than you earned. Let's look for ways to cut back."
      }`;
    } else if (text.includes('budget')) {
      if (budgets.length > 0) {
        reply = `Your recent budgets are set at: **$${budgets[0].limit.toFixed(2)}** for month ${budgets[0].month}. Keep tracking your purchases against this threshold.`;
      } else {
        reply = `You haven't set a budget yet. Set a budget limit on your dashboard so I can help track your spending limit!`;
      }
    } else {
      reply = `Hello ${req.user.name}! I am your Zenovise Wallet AI. I can answer questions about your transactions, budgets, and savings. For example, try asking me: *"Where did I spend the most?"* or *"What is my current balance?"* 

*(Note: Install your Google Gemini API key to activate natural conversational AI intelligence!)*`;
    }

    res.json({ reply, isMocked: true });
  } catch (error) {
    next(error);
  }
};
