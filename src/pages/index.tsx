import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  apiGetExpense,
  apiAddExpense,
  apiDeleteExpense,
  getTotalExpense,
} from "@/api/expenseapi";
import { getWalletapi, AddWalletapi, DeductWalletapi } from "@/api/walletapi";
import { useRouter } from "next/navigation";
import {
  Wallet,
  TrendingDown,
  Plus,
  Trash2,
  Edit3,
  CreditCard,
  Minus,
  Receipt,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface Expense {
  id: number;
  title: string;
  category: string;
  amount: number;
}

interface ExpenseFormValues {
  title: string;
  category: string;
  amount: number | "";
}

interface WalletFormValues {
  walletInput: number | "";
}

export default function Home() {
  const router = useRouter();

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [totalExpense, setTotalExpense] = useState(0);
  const [walletBalance, setWalletBalance] = useState(0);
const [editExpenseApiError, setEditExpenseApiError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [size] = useState(2);
  const [totalPages, setTotalPages] = useState(0);

  const [addExpenseApiError, setAddExpenseApiError] = useState<string | null>(
    null,
  );
  const [walletApiError, setWalletApiError] = useState<string | null>(null);
  const [isWalletUpdating, setIsWalletUpdating] = useState(false);

  const {
    control: expenseControl,
    handleSubmit: handleExpenseSubmit,
    reset: resetExpenseForm,
    formState: { errors: expenseErrors, isSubmitting: isAddingExpense },
  } = useForm<ExpenseFormValues>({
    defaultValues: { title: "", category: "", amount: "" },
    mode: "onSubmit",
  });

  const {
    control: walletControl,
    trigger: triggerWallet,
    getValues: getWalletValues,
    reset: resetWalletForm,
    formState: { errors: walletErrors },
  } = useForm<WalletFormValues>({
    defaultValues: { walletInput: "" },
    mode: "onSubmit",
  });

  const fetchData = async (pageNumber = 0) => {
    try {
      const exp = await apiGetExpense(pageNumber, size);
      const total = await getTotalExpense();
      const wallet = await getWalletapi();

      setExpenses(exp?.data?.content ?? []);
      setTotalExpense(Number(total?.data ?? 0));
      setWalletBalance(Number(wallet?.data?.balance ?? 0));

      setTotalPages(exp?.data?.totalPages ?? 0);
      setPage(exp?.data?.number ?? 0);
    } catch (error) {
      console.error("Failed to fetch data", error);
    }
  };

  useEffect(() => {
    fetchData(0);
  }, []);

  const onSubmitExpense = async (data: ExpenseFormValues) => {
    setAddExpenseApiError(null);
    try {
      await apiAddExpense({
        title: data.title.trim(),
        category: data.category.trim(),
        amount: Number(data.amount),
      });

      resetExpenseForm();
      await fetchData(page);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Unable to add expense. Please try again.";
      setAddExpenseApiError(String(message));
    }
  };

  const handleDelete = async (id: number) => {
    await apiDeleteExpense(id);
    if (expenses.length === 1 && page > 0) {
      await fetchData(page - 1);
    } else {
      await fetchData(page);
    }
  };

  const handleWalletAction = async (action: "add" | "deduct") => {
    setWalletApiError(null);

    const isValid = await triggerWallet("walletInput");
    if (!isValid) return;

    const value = Number(getWalletValues("walletInput"));

    try {
      setIsWalletUpdating(true);
      if (action === "add") {
        await AddWalletapi({ balance: value });
        setWalletBalance((prev) => prev + value);
      } else {
        await DeductWalletapi({ balance: value });
        setWalletBalance((prev) => prev - value);
      }
      resetWalletForm();
      await fetchData(page);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        "Unable to update wallet. Please try again.";
      setWalletApiError(String(message));
    } finally {
      setIsWalletUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 p-4 md:p-8 text-zinc-800 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <div className="p-3.5 bg-white rounded-2xl shadow-sm border border-zinc-200 text-zinc-900">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-900">
              Expense Tracker
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Manage your wallet balance and monitor your spending securely.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-zinc-900 to-zinc-800 p-8 rounded-3xl border border-zinc-700 shadow-xl text-white relative overflow-hidden group">
            <div className="absolute -top-6 -right-6 text-white/5 group-hover:text-white/10 transition-colors duration-500">
              <Wallet className="w-40 h-40" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-zinc-400 mb-3">
                <CreditCard className="w-4 h-4" />
                <p className="text-xs font-semibold uppercase tracking-wider">
                  Wallet Balance
                </p>
              </div>
              <p className="text-5xl font-bold tracking-tight">
                ${walletBalance.toFixed(2)}
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3 items-start">
                <div className="w-full relative">
                  <Controller
                    name="walletInput"
                    control={walletControl}
                    rules={{
                      required: "Amount is required",
                      min: { value: 0.01, message: "Must be > 0" },
                    }}
                    render={({ field }) => (
                      <input
                        {...field}
                        type="number"
                        step="0.01"
                        placeholder="Enter amount..."
                        className={`w-full bg-white/5 border ${
                          walletErrors.walletInput
                            ? "border-rose-500/50 focus:border-rose-500/50 focus:ring-rose-500/50"
                            : "border-white/10 focus:border-emerald-500/50 focus:ring-emerald-500/50"
                        } px-4 py-3 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 transition-all`}
                      />
                    )}
                  />
                  {walletErrors.walletInput && (
                    <p className="absolute -bottom-6 left-1 text-xs text-rose-300">
                      {walletErrors.walletInput.message}
                    </p>
                  )}
                  {walletApiError && (
                    <div className="mt-2 sm:mt-0 sm:absolute sm:-bottom-12 sm:left-0 z-20">
                      <p className="text-xs text-rose-200 bg-rose-500/20 border border-rose-500/30 px-3 py-2 rounded-lg backdrop-blur-md shadow-sm">
                        {walletApiError}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 w-full sm:w-auto mt-4 sm:mt-0">
                  <button
                    onClick={() => handleWalletAction("add")}
                    disabled={isWalletUpdating}
                    className="flex items-center justify-center gap-1.5 flex-1 sm:flex-none bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/60 text-white px-5 py-3 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95 disabled:active:scale-100"
                  >
                    <Plus className="w-4 h-4" /> Add
                  </button>
                  <button
                    onClick={() => handleWalletAction("deduct")}
                    disabled={isWalletUpdating}
                    className="flex items-center justify-center gap-1.5 flex-1 sm:flex-none bg-white/10 hover:bg-white/20 disabled:bg-white/5 text-white px-5 py-3 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95 disabled:active:scale-100"
                  >
                    <Minus className="w-4 h-4" /> Deduct
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm flex flex-col justify-center transition-shadow hover:shadow-md">
            <div className="flex items-center gap-2 text-rose-500 mb-3">
              <TrendingDown className="w-5 h-5" />
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Total Expense
              </p>
            </div>
            <p className="text-5xl font-bold tracking-tight text-rose-600">
              ${totalExpense.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-3xl border border-zinc-200 shadow-sm transition-shadow hover:shadow-md">
          <h2 className="text-base font-semibold text-zinc-800 mb-5 flex items-center gap-2">
            <div className="p-1.5 bg-zinc-100 rounded-lg">
              <Plus className="w-4 h-4 text-zinc-700" />
            </div>
            Add New Expense
          </h2>

          {addExpenseApiError && (
            <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50/50 px-4 py-3 text-sm text-rose-600 shadow-sm flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div>
              {addExpenseApiError}
            </div>
          )}

          <form
            onSubmit={handleExpenseSubmit(onSubmitExpense)}
            className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-start"
          >
            <div className="col-span-1 sm:col-span-1">
              <Controller
                name="title"
                control={expenseControl}
                rules={{ required: "Title is required" }}
                render={({ field }) => (
                  <input
                    {...field}
                    placeholder="Title (e.g., Groceries)"
                    className={`w-full border px-4 py-3 rounded-xl text-sm bg-zinc-50/50 focus:bg-white focus:outline-none focus:ring-2 transition-all shadow-sm ${
                      expenseErrors.title
                        ? "border-rose-300 focus:border-rose-400 focus:ring-rose-400/20"
                        : "border-zinc-200 focus:border-zinc-400 focus:ring-zinc-900/10"
                    }`}
                  />
                )}
              />
              {expenseErrors.title && (
                <p className="text-xs text-rose-500 mt-1.5 ml-1">
                  {expenseErrors.title.message}
                </p>
              )}
            </div>

            <div className="col-span-1 sm:col-span-1">
              <Controller
                name="category"
                control={expenseControl}
                rules={{ required: "Category is required" }}
                render={({ field }) => (
                  <input
                    {...field}
                    placeholder="Category (e.g., Food)"
                    className={`w-full border px-4 py-3 rounded-xl text-sm bg-zinc-50/50 focus:bg-white focus:outline-none focus:ring-2 transition-all shadow-sm ${
                      expenseErrors.category
                        ? "border-rose-300 focus:border-rose-400 focus:ring-rose-400/20"
                        : "border-zinc-200 focus:border-zinc-400 focus:ring-zinc-900/10"
                    }`}
                  />
                )}
              />
              {expenseErrors.category && (
                <p className="text-xs text-rose-500 mt-1.5 ml-1">
                  {expenseErrors.category.message}
                </p>
              )}
            </div>

            <div className="col-span-1 sm:col-span-1">
              <Controller
                name="amount"
                control={expenseControl}
                rules={{
                  required: "Amount is required",
                  min: { value: 0.01, message: "Must be greater than $0" },
                }}
                render={({ field }) => (
                  <input
                    {...field}
                    type="number"
                    step="0.01"
                    placeholder="Amount ($)"
                    className={`w-full border px-4 py-3 rounded-xl text-sm bg-zinc-50/50 focus:bg-white focus:outline-none focus:ring-2 transition-all shadow-sm ${
                      expenseErrors.amount
                        ? "border-rose-300 focus:border-rose-400 focus:ring-rose-400/20"
                        : "border-zinc-200 focus:border-zinc-400 focus:ring-zinc-900/10"
                    }`}
                  />
                )}
              />
              {expenseErrors.amount && (
                <p className="text-xs text-rose-500 mt-1.5 ml-1">
                  {expenseErrors.amount.message}
                </p>
              )}
            </div>

            <div className="col-span-1 sm:col-span-1">
              <button
                type="submit"
                disabled={isAddingExpense}
                className="w-full bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 disabled:text-zinc-500 text-white px-4 py-3 rounded-xl text-sm font-semibold transition-all shadow-md active:scale-95 disabled:active:scale-100 flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                {isAddingExpense ? "Adding..." : "Add Expense"}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white border border-zinc-200 rounded-3xl shadow-sm overflow-hidden flex flex-col">
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 uppercase text-xs tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-semibold">Title</th>
                  <th className="px-6 py-4 font-semibold">Category</th>
                  <th className="px-6 py-4 font-semibold text-right">Amount</th>
                  <th className="px-6 py-4 font-semibold text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {expenses.map((e) => (
                  <tr
                    key={e.id}
                    className="hover:bg-zinc-50/80 transition-colors group"
                  >
                    <td className="px-6 py-4 font-medium text-zinc-900">
                      {e.title}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-100 text-zinc-600 border border-zinc-200/60">
                        {e.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-medium text-zinc-900">
                      ${e.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 md:opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => router.push(`/edit-expense/${e.id}`)}
                          className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-all"
                          title="Edit"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(e.id)}
                          className="p-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {expenses.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-16 text-center bg-zinc-50/30"
                    >
                      <div className="flex flex-col items-center justify-center text-zinc-400">
                        <div className="p-4 bg-white rounded-2xl shadow-sm border border-zinc-100 mb-4">
                          <Receipt className="w-8 h-8 text-zinc-300" />
                        </div>
                        <p className="text-base font-medium text-zinc-600">
                          No expenses found
                        </p>
                        <p className="text-sm mt-1">
                          Add your first expense to start tracking!
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 0 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-200 bg-zinc-50/50">
              <span className="text-sm text-zinc-500">
                Page{" "}
                <span className="font-medium text-zinc-900">{page + 1}</span> of{" "}
                <span className="font-medium text-zinc-900">{totalPages}</span>
              </span>

              <div className="flex items-center gap-2">
                <button
                  disabled={page === 0}
                  onClick={() => fetchData(page - 1)}
                  className="flex items-center justify-center p-2 rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 disabled:opacity-50 disabled:hover:bg-white disabled:cursor-not-allowed transition-all shadow-sm"
                  aria-label="Previous Page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={page + 1 >= totalPages}
                  onClick={() => fetchData(page + 1)}
                  className="flex items-center justify-center p-2 rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 disabled:opacity-50 disabled:hover:bg-white disabled:cursor-not-allowed transition-all shadow-sm"
                  aria-label="Next Page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
