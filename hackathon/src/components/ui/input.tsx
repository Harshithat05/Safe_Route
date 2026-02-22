import { cn } from "@/lib/utils";
import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, ...props }, ref) => {
        return (
            <div className="w-full space-y-1.5">
                {label && <label className="text-sm font-medium text-slate-300">{label}</label>}
                <input
                    ref={ref}
                    className={cn(
                        "w-full rounded-lg border border-white/10 bg-black/20 px-4 py-2.5 text-slate-100 placeholder:text-slate-500 focus:border-blue-500/50 focus:bg-black/40 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all duration-200",
                        error && "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20",
                        className
                    )}
                    {...props}
                />
                {error && <p className="text-xs text-red-400">{error}</p>}
            </div>
        );
    }
);
Input.displayName = "Input";
