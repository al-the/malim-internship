type BadgeVariant =
  | "default"
  | "pending"
  | "approved"
  | "rejected"
  | "active"
  | "onboarding"
  | "completed"
  | "withdrawn"
  | "submitted"
  | "reviewed"
  | "draft"
  | "duplicate"
  | "warning";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-[#F0F0ED] text-malim-secondary border-malim-border",
  pending: "bg-[#F0F0ED] text-malim-secondary border-malim-border",
  approved: "bg-malim-black text-white border-malim-black",
  rejected: "bg-white text-malim-danger border-malim-danger",
  active: "bg-malim-black text-white border-malim-black",
  onboarding: "bg-[#F0F0ED] text-malim-secondary border-malim-border",
  completed: "bg-[#E8E8E4] text-malim-black border-malim-border",
  withdrawn: "bg-white text-malim-secondary border-malim-border",
  submitted: "bg-[#F0F0ED] text-malim-secondary border-malim-border",
  reviewed: "bg-[#E8E8E4] text-malim-black border-malim-border",
  draft: "bg-[#F0F0ED] text-malim-secondary border-malim-border",
  duplicate: "bg-amber-50 text-amber-700 border-amber-300",
  warning: "bg-amber-50 text-amber-700 border-amber-300",
};

export function Badge({ variant = "default", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium border rounded-full ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
