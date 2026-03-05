import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center bg-accent font-medium text-muted-foreground transition-all hover:bg-accent-hover hover:text-foreground active:scale-95",
  {
    variants: {
      size: {
        default: "h-9 rounded-xl px-4 text-xs",
        icon: "h-9 w-9 rounded-xl text-xs",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
);

interface ButtonProps extends VariantProps<typeof buttonVariants> {
  children?: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

const Button = ({ className, size, children, onClick }: ButtonProps) => {
  return (
    <button
      className={cn(buttonVariants({ size, className }))}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
};

export { Button, buttonVariants };
