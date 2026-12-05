import { Card } from "@/components/ui/Card"

export interface DashboardCardProps {
  title: string
  value: string
  subtitle?: string
  variant?: "default" | "warning" | "success"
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
  }
  const subtitleColors: Record<string, string> = {
    default: "text-muted-foreground",
    warning: "text-amber-800/90",
    success: "text-emerald-800/90",
  }
  return (
    <Card className={variants[variant]}>
      <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</h3>
      <div className="text-2xl font-bold mt-1">{value}</div>
      {subtitle && (
        <p className={`text-xs mt-1 ${subtitleColors[variant]}`}>{subtitle}</p>
      )}
    </Card>
  )
}
