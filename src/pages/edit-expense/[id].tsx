import { apiEditExpense, apiGetExpenseById } from "@/api/expenseapi";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useForm, useController, Control } from "react-hook-form";

type ExpenseForm = {
  title: string;
  amount: number;
  category: string;
};
type ControlledInputProps = {
  name: keyof ExpenseForm;
  control: Control<ExpenseForm>;
  label: string;
  type?: string;
  placeholder?: string;
  rules?: object;
  min?: string;
  step?: string;
};

function ControlledInput({
  name,
  control,
  label,
  type = "text",
  placeholder,
  rules,
  min,
  step,
}: ControlledInputProps) {
  const {
    field,
    fieldState: { error },
  } = useController({
    name,
    control,
    rules,
  });

  const isInvalid = !!error;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-xs font-medium text-zinc-600">
        {label}
      </label>
      <input
        {...field}
        id={name}
        type={type}
        min={min}
        step={step}
        placeholder={placeholder}
        className={`w-full border px-3.5 py-2 rounded-lg text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none focus:ring-2 transition-all ${
          isInvalid
            ? "border-red-300 focus:ring-red-950/10 focus:border-red-500"
            : "border-zinc-200 focus:ring-zinc-950/10 focus:border-zinc-950"
        }`}
      />
      {isInvalid && (
        <span className="text-xs font-medium text-red-600 mt-0.5">
          {error.message}
        </span>
      )}
    </div>
  );
}

export default function EditExpense() {
  const router = useRouter();
  const { id } = router.query;
  const [loading, setLoading] = useState(true);

  const { control, handleSubmit, setValue, setError } = useForm<ExpenseForm>({
    defaultValues: {
      title: "",
      amount: 0,
      category: "",
    },
  });

  useEffect(() => {
    if (!id) return;

    const loadExpense = async () => {
      try {
        setLoading(true);
        const res = await apiGetExpenseById(Number(id));
        const expense = res.data;

        setValue("title", expense.title);
        setValue("amount", expense.amount);
        setValue("category", expense.category);
      } catch (err) {
        console.error("Failed to load expense", err);
      } finally {
        setLoading(false);
      }
    };

    loadExpense();
  }, [id, setValue]);

  const onSubmit = async (data: ExpenseForm) => {
    try {
      await apiEditExpense(Number(id), data);
      router.push("/");
    } catch (err: any) {
      console.error("Update failed", err);

      if (err.response?.data?.error === "Insufficient Balance") {
        setError("amount", {
          type: "server",
          message: err.response.data.message || "Insufficient wallet balance.",
        });
      } else {
        setError("root", {
          message: "An unexpected error occurred. Please try again.",
        });
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-200 border-t-zinc-900" />
          <p className="text-sm font-medium text-zinc-500">
            Loading expense...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4 py-12 antialiased">
      <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 pt-6 pb-4 border-b border-zinc-100">
          <h1 className="text-lg font-semibold text-zinc-900 tracking-tight">
            Edit Expense
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            Update your expense details and keep your budget accurate.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="p-6 flex flex-col gap-5"
        >
          <ControlledInput
            name="title"
            control={control}
            label="Expense Title"
            placeholder="e.g., Grocery Shopping"
            rules={{ required: "Title is required" }}
          />
          <ControlledInput
            name="amount"
            control={control}
            label="Amount ($)"
            type="number"
            min="0"
            step="any"
            placeholder="0.00"
            rules={{
              required: "Amount is required",
              validate: (value: number) =>
                value > 0 || "Amount must be greater than 0",
              valueAsNumber: true,
            }}
          />

          <ControlledInput
            name="category"
            control={control}
            label="Category"
            placeholder="e.g., Food & Dining"
            rules={{ required: "Category is required" }}
          />

          <div className="flex items-center gap-3 pt-4 mt-2 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="flex-1 text-sm font-medium border border-zinc-200 text-zinc-700 rounded-lg py-2.5 hover:bg-zinc-50 transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-200"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex-[2] text-sm font-medium bg-zinc-950 text-white rounded-lg py-2.5 hover:bg-zinc-800 transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-950/20"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
