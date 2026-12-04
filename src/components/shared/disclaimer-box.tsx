import { AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface DisclaimerBoxProps {
  title?: string;
  children: React.ReactNode;
  variant?: "info" | "warning";
  className?: string;
}

export function DisclaimerBox({
  title = "Important Notice",
  children,
  variant = "info",
  className,
}: DisclaimerBoxProps) {
  const Icon = variant === "warning" ? AlertTriangle : Info;
  return (
    <div
      className={cn(
        "rounded-xl border p-4 text-xs leading-relaxed",
        variant === "warning"
          ? "border-amber-500/30 bg-amber-500/10 text-amber-200"
          : "border-gold-500/25 bg-charcoal-900/90 text-zinc-300",
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
        <div>
          <p className="font-semibold text-white mb-0.5">{title}</p>
          <div>{children}</div>
        </div>
      </div>
    </div>
  );
}
