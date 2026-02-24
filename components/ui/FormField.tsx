import { forwardRef, SelectHTMLAttributes, TextareaHTMLAttributes, InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { FieldError } from "react-hook-form";

interface BaseFieldProps {
    label?: string;
    error?: FieldError | undefined;
    helperText?: string;
    required?: boolean;
    className?: string;
}

// Label Component
export const Label = ({
    className,
    children,
    required,
    htmlFor,
}: {
    className?: string;
    children: React.ReactNode;
    required?: boolean;
    htmlFor?: string;
}) => (
    <label
        htmlFor={htmlFor}
        className={cn(
            "block text-[10px] font-black uppercase tracking-widest text-[#B8A99A] mb-1.5",
            className
        )}
    >
        {children}
        {required && <span className="text-[#E57373] ml-1">*</span>}
    </label>
);

// Input Component
export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, BaseFieldProps { }

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, type, label, error, helperText, required, ...props }, ref) => {
        return (
            <div className="w-full">
                {label && <Label htmlFor={props.id} required={required}>{label}</Label>}
                <div className="relative">
                    <input
                        type={type}
                        className={cn(
                            "flex h-11 w-full rounded-xl border border-[#E2D9D0] bg-[#FDFCFB] px-4 py-2 text-sm text-[#2D2D2D] ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#B8A99A]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCDA2] focus-visible:border-transparent disabled:cursor-not-allowed disabled:opacity-50 transition-all",
                            error && "border-[#E57373] focus-visible:ring-[#E57373]",
                            className
                        )}
                        ref={ref}
                        {...props}
                    />
                </div>
                {helperText && !error && (
                    <p className="mt-1.5 text-[10px] text-[#B8A99A]">{helperText}</p>
                )}
                {error && (
                    <p className="mt-1.5 text-[10px] font-bold text-[#E57373] animate-in slide-in-from-top-1">
                        {error.message}
                    </p>
                )}
            </div>
        );
    }
);
Input.displayName = "Input";

// Textarea Component
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, BaseFieldProps { }

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className, label, error, helperText, required, ...props }, ref) => {
        return (
            <div className="w-full">
                {label && <Label htmlFor={props.id} required={required}>{label}</Label>}
                <div className="relative">
                    <textarea
                        className={cn(
                            "flex min-h-[80px] w-full rounded-xl border border-[#E2D9D0] bg-[#FDFCFB] px-4 py-3 text-sm text-[#2D2D2D] ring-offset-background placeholder:text-[#B8A99A]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCDA2] focus-visible:border-transparent disabled:cursor-not-allowed disabled:opacity-50 transition-all resize-none",
                            error && "border-[#E57373] focus-visible:ring-[#E57373]",
                            className
                        )}
                        ref={ref}
                        {...props}
                    />
                </div>
                {helperText && !error && (
                    <p className="mt-1.5 text-[10px] text-[#B8A99A]">{helperText}</p>
                )}
                {error && (
                    <p className="mt-1.5 text-[10px] font-bold text-[#E57373] animate-in slide-in-from-top-1">
                        {error.message}
                    </p>
                )}
            </div>
        );
    }
);
Textarea.displayName = "Textarea";

// Select Component
export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement>, BaseFieldProps {
    options: { label: string; value: string | number }[];
    placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
    ({ className, label, error, helperText, required, options, placeholder, ...props }, ref) => {
        return (
            <div className="w-full">
                {label && <Label htmlFor={props.id} required={required}>{label}</Label>}
                <div className="relative">
                    <select
                        className={cn(
                            "flex h-11 w-full rounded-xl border border-[#E2D9D0] bg-[#FDFCFB] px-4 py-2 text-sm text-[#2D2D2D] ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFCDA2] focus-visible:border-transparent disabled:cursor-not-allowed disabled:opacity-50 transition-all appearance-none cursor-pointer",
                            error && "border-[#E57373] focus-visible:ring-[#E57373]",
                            className
                        )}
                        ref={ref}
                        {...props}
                    >
                        {placeholder && (
                            <option value="" disabled selected>
                                {placeholder}
                            </option>
                        )}
                        {options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#B8A99A]">
                        <svg
                            width="10"
                            height="6"
                            viewBox="0 0 10 6"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M1 1L5 5L9 1"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </div>
                </div>
                {helperText && !error && (
                    <p className="mt-1.5 text-[10px] text-[#B8A99A]">{helperText}</p>
                )}
                {error && (
                    <p className="mt-1.5 text-[10px] font-bold text-[#E57373] animate-in slide-in-from-top-1">
                        {error.message}
                    </p>
                )}
            </div>
        );
    }
);
Select.displayName = "Select";
