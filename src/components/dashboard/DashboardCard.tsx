import { Card } from "@/components/ui/Card";

export interface DashboardCardProps {
  title: string;
  value: string;
  subtitle?: string;
  variant?: "default" | "warning" | "success";
}

export function DashboardCard({
  title,
  value,
  subtitle,
  variant = "default",
}: DashboardCardProps) {
  const variants: Record<string, string> = {
    default: "border-input",
    warning: "border-amber-200 bg-amber-50/50",
    success: "border-emerald-200 bg-emerald-50/50",
  };
  return (
    <Card className={variants[variant]}>
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      <div className="text-2xl font-bold mt-1">{value}</div>
      {subtitle && (
        <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
      )}
    </Card>
  );
}
