import { type ReactNode } from "react";
import { cn } from "../utils";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  InfoIcon,
  XCircleIcon,
} from "./icons";

const variants = {
  info: { cls: "bg-accent/10 text-accent border-accent/30", Icon: InfoIcon },
  success: { cls: "bg-success/10 text-success border-success/30", Icon: CheckCircleIcon },
  warning: { cls: "bg-warning/10 text-warning border-warning/30", Icon: AlertTriangleIcon },
  destructive: {
    cls: "bg-destructive/10 text-destructive border-destructive/30",
    Icon: XCircleIcon,
  },
} as const;

export interface AlertProps {
  variant?: keyof typeof variants;
  title?: string;
  children?: ReactNode;
  className?: string;
}

export function Alert({ variant = "info", title, children, className }: AlertProps) {
  const { cls, Icon } = variants[variant];
  return (
    <div
      role="alert"
      className={cn(
        "flex gap-3 rounded-lg border p-4 text-sm",
        cls,
        className,
      )}
    >
      <Icon className="h-5 w-5 shrink-0" />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="opacity-90">{children}</div>}
      </div>
    </div>
  );
}
