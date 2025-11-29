import { useEffect, useMemo, useState } from "react";
import "./App.css";
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { format, formatDistanceToNow, subDays } from "date-fns";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { db, ensureAnonymousUser, firebaseAvailable } from "./firebase";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

function App() {
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [uid, setUid] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dataLoading, setDataLoading] = useState(!firebaseAvailable);
  const [insight, setInsight] = useState(null);
  const [insightError, setInsightError] = useState("");
  const [insightLoading, setInsightLoading] = useState(false);
  const [form, setForm] = useState({
    amount: "",
    category: "groceries",
    direction: "expense",
    note: "",
  });
  const analyticsUrl = import.meta.env.VITE_ANALYTICS_SERVICE_URL;

  useEffect(() => {
    try {
      if (!firebaseAvailable || !db) {
        setError("Firebase connection failed. Please check your environment variables.");
        setDataLoading(false);
        return;
      }

      let unsubscribe;
      let unsubscribeBudgets;
      (async () => {
        try {
          const user = await ensureAnonymousUser();
          setUid(user?.uid ?? null);
          if (!user) {
            setError("Unable to authenticate user.");
            setDataLoading(false);
            return;
          }

          const txRef = collection(db, "transactions", user.uid, "entries");
          const q = query(txRef, orderBy("occurredAt", "desc"));
          unsubscribe = onSnapshot(
            q,
            (snap) => {
              const mapped = snap.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
              }));
              setTransactions(mapped);
              setDataLoading(false);
            },
            (err) => {
              console.error("Error fetching transactions:", err);
              setError("Failed to load transactions.");
              setDataLoading(false);
            }
          );

          const budgetsRef = collection(db, "budgets", user.uid, "categories");
          unsubscribeBudgets = onSnapshot(
            budgetsRef,
            (snap) => {
              const mapped = snap.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
              }));
              setBudgets(mapped);
            },
            (err) => {
              console.error("Error fetching budgets:", err);
            }
          );
        } catch (err) {
          console.error("Error initializing data:", err);
          setError("Failed to initialize application: " + err.message);
          setDataLoading(false);
        }
      })();

      return () => {
        unsubscribe?.();
        unsubscribeBudgets?.();
      };
    } catch (err) {
      console.error("Unexpected error in useEffect:", err);
      setError("Application error: " + err.message);
    }
  }, []);

  useEffect(() => {
    if (!uid || !analyticsUrl) {
      setInsight(null);
      return;
    }
    let ignore = false;
    const controller = new AbortController();
    async function fetchInsights() {
      setInsightLoading(true);
      setInsightError("");
      try {
        const url = new URL("/insights/daily", analyticsUrl);
        url.searchParams.set("uid", uid);
        url.searchParams.set("days", "7");
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
          const message =
            res.status === 404
              ? "No analytics yet. Add a transaction to get insights."
              : "Analytics service unavailable.";
          throw new Error(message);
        }
        const data = await res.json();
        if (!ignore) {
          setInsight(data);
        }
      } catch (err) {
        if (ignore || err.name === "AbortError") return;
        console.error("Analytics fetch failed", err);
        setInsight(null);
        setInsightError(err.message);
      } finally {
        if (!ignore) {
          setInsightLoading(false);
        }
      }
    }
    fetchInsights();
    return () => {
      ignore = true;
      controller.abort();
    };
  }, [uid, analyticsUrl, transactions.length]);

  const totals = useMemo(() => {
    return transactions.reduce(
      (acc, tx) => {
        const value = tx.amount / 100;
        if (tx.direction === "income") {
          acc.income += value;
        } else {
          acc.expense += value;
        }
        return acc;
      },
      { income: 0, expense: 0 }
    );
  }, [transactions]);

  const balance = totals.income - totals.expense;

  // Helper to safely get a Date object from various Firestore formats
  const getDate = (dateOrTimestamp) => {
    if (!dateOrTimestamp) return null;
    if (dateOrTimestamp.toDate && typeof dateOrTimestamp.toDate === "function") {
      return dateOrTimestamp.toDate();
    }
    if (dateOrTimestamp instanceof Date) {
      return dateOrTimestamp;
    }
    // Handle serialized timestamps (seconds/nanoseconds)
    if (dateOrTimestamp.seconds) {
      return new Date(dateOrTimestamp.seconds * 1000);
    }
    return new Date(dateOrTimestamp);
  };

  const chartData = useMemo(() => {
    const days = Array.from({ length: 7 }).map((_, idx) => {
      const date = subDays(new Date(), 6 - idx);
      return {
        label: format(date, "MMM d"),
        income: 0,
        expense: 0,
      };
    });

    transactions.forEach((tx) => {
      const dateObj = getDate(tx.occurredAt || tx.createdAt);
      if (!dateObj) return;

      const label = format(dateObj, "MMM d");
      const bucket = days.find((d) => d.label === label);
      if (!bucket) return;

      const value = tx.amount / 100;
      if (tx.direction === "income") {
        bucket.income += value;
      } else {
        bucket.expense += value;
      }
    });

    return days;
  }, [transactions]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.amount) return;

    if (!firebaseAvailable || !db || !uid) {
      setError("Cannot save transaction. Firebase is not connected.");
      return;
    }

    const cents = Math.round(Number(form.amount) * 100);
    const newTx = {
      amount: cents,
      category: form.category,
      direction: form.direction,
      note: form.note,
      source: "manual",
    };

    try {
      setLoading(true);
      const txRef = collection(db, "transactions", uid, "entries");
      await addDoc(txRef, {
        ...newTx,
        occurredAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      });
      setForm({ ...form, amount: "", note: "" });
    } catch (err) {
      console.error(err);
      setError("Unable to save transaction.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app__header">
        <div>
          <h1>Welcome back 👋</h1>
          <p className="muted">
            Track SMS-sourced expenses, curated budgets, and run insights.
          </p>
        </div>
        <div className="connection">
          <span
            className={`status-dot ${dataLoading ? "status-dot--loading" : firebaseAvailable ? "status-dot--ok" : "status-dot--warn"}`}
          />
          {dataLoading
            ? "Loading data..."
            : firebaseAvailable
              ? "Connected to database"
              : "Connection failed"}
        </div>
      </header>

      {error && (
        <div className="error-banner">
          <p>{error}</p>
        </div>
      )}

      <section className="grid stats">
        <StatCard label="Balance" value={currency.format(balance)} />
        <StatCard label="Income" value={currency.format(totals.income)} />
        <StatCard label="Expenses" value={currency.format(totals.expense)} />
        <StatCard label="Transactions" value={transactions.length} />
      </section>

      <section className="grid overview">
        <div className="panel">
          <div className="panel__head">
            <h2>Weekly cashflow</h2>
            <span className="muted">Last 7 days</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F97316" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
              <XAxis dataKey="label" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="income"
                stroke="#10B981"
                fillOpacity={1}
                fill="url(#income)"
              />
              <Area
                type="monotone"
                dataKey="expense"
                stroke="#F97316"
                fillOpacity={1}
                fill="url(#expense)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="panel">
          <div className="panel__head">
            <h2>Budgets</h2>
            <span className="muted">{budgets.length} categories</span>
          </div>
          <div className="budgets">
            {budgets.length === 0 ? (
              <p className="muted">No budgets configured yet.</p>
            ) : (
              budgets.map((budget) => {
                const ratio = Math.min((budget.spent || 0) / budget.limit, 1);
                return (
                  <div className="budget-card" key={budget.id}>
                    <div className="budget-card__top">
                      <strong>{budget.name}</strong>
                      <span>{Math.round(ratio * 100)}%</span>
                    </div>
                    <div className="progress">
                      <div
                        className="progress__bar"
                        style={{ width: `${ratio * 100}%` }}
                      />
                    </div>
                    <p className="muted">
                      {currency.format((budget.spent || 0) / 100)} /{" "}
                      {currency.format(budget.limit / 100)}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>
        <InsightPanel insight={insight} loading={insightLoading} error={insightError} />
      </section>

      <section className="grid transactions">
        <div className="panel">
          <div className="panel__head">
            <h2>Transactions</h2>
            <span className="muted">Latest activity</span>
          </div>
          {dataLoading ? (
            <p className="muted">Loading transactions...</p>
          ) : transactions.length === 0 ? (
            <p className="muted">No transactions yet. Add one to get started!</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Note</th>
                  <th>Category</th>
                  <th>Source</th>
                  <th>Amount</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td>{tx.note || "No description"}</td>
                    <td className="muted">{tx.category}</td>
                    <td>
                      <span className={`chip chip--${tx.source || "manual"}`}>
                        {tx.source || "manual"}
                      </span>
                    </td>
                    <td
                      className={
                        tx.direction === "income" ? "positive" : "negative"
                      }
                    >
                      {tx.direction === "income" ? "+" : "-"}
                      {currency.format(tx.amount / 100)}
                    </td>
                    <td className="muted">
                      {(() => {
                        const date = tx.occurredAt?.toDate ? tx.occurredAt.toDate() : (tx.occurredAt ? new Date(tx.occurredAt) : null);
                        if (!date) return "—";
                        try {
                          return formatDistanceToNow(date, { addSuffix: true });
                        } catch (e) {
                          return "—";
                        }
                      })()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="panel">
          <div className="panel__head">
            <h2>Add transaction</h2>
            <span className="muted">
              Submit manual entries or test the SMS pipeline
            </span>
          </div>
          <form className="form" onSubmit={handleSubmit}>
            <label>
              Amount (INR)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
              />
            </label>
            <label>
              Category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="groceries">Groceries</option>
                <option value="transport">Transport</option>
                <option value="entertainment">Entertainment</option>
                <option value="salary">Salary</option>
              </select>
            </label>
            <label>
              Direction
              <select
                value={form.direction}
                onChange={(e) => setForm({ ...form, direction: e.target.value })}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </label>
            <label>
              Note
              <input
                type="text"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
              />
            </label>
            <button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save transaction"}
            </button>
            {error && <p className="error">{error}</p>}
          </form>
        </div>
      </section>
    </div>
  );
}

function InsightPanel({ insight, loading, error }) {
  const periodStart = insight?.start ? format(new Date(insight.start), "MMM d") : "—";
  const periodEnd = insight?.end ? format(new Date(insight.end), "MMM d") : "—";
  return (
    <div className="panel">
      <div className="panel__head">
        <h2>Insights</h2>
        <span className="muted">Python analytics API</span>
      </div>
      {loading && <p className="muted">Loading insight snapshot…</p>}
      {!loading && error && <p className="error">{error}</p>}
      {!loading && !error && insight && (
        <div className="insights">
          <div className="insight-metrics">
            <div>
              <p className="muted">Income (7d)</p>
              <strong>{currency.format(insight.total_income ?? 0)}</strong>
            </div>
            <div>
              <p className="muted">Expenses (7d)</p>
              <strong>{currency.format(insight.total_expense ?? 0)}</strong>
            </div>
            <div>
              <p className="muted">Period</p>
              <strong>
                {periodStart} - {periodEnd}
              </strong>
            </div>
          </div>
          <div>
            <p className="muted">Top categories</p>
            <ul className="insight-list">
              {insight.top_categories?.length
                ? insight.top_categories.map((category) => (
                  <li key={category}>{category}</li>
                ))
                : "No categories yet"}
            </ul>
          </div>
        </div>
      )}
      {!loading && !error && !insight && (
        <p className="muted">
          Connect the Python analytics service to surface spend insights.
        </p>
      )}
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="panel stat-card">
      <p className="muted">{label}</p>
      <h3>{value}</h3>
    </div>
  );
}

export default App;
