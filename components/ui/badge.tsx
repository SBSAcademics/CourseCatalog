import { cn } from "@/lib/utils";

export function Badge({
  children,
  tone = "default"
}: {
  children: React.ReactNode;
  tone?: "default" | "success" | "warning" | "danger";
}) {
  const styles = {
    default: "bg-slate-700/60 text-slate-100",
    success: "bg-emerald-500/20 text-emerald-200",
    warning: "bg-amber-400/20 text-amber-200",
    danger: "bg-rose-500/20 text-rose-200"
  };

  return (
    <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", styles[tone])}>
      {children}
    </span>
  );
}
