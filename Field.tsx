import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/utils";

interface Props extends ComponentProps<"input"> {
  label: string;
  error?: string;
}

/** Labelled input with an inline, screen-reader linked error message. */
export function Field({ label, error, className, ...rest }: Props) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold text-foreground">{label}</label>
      <input
        id={id}
        placeholder={label}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          "h-[46px] w-full rounded-md border bg-white px-3 text-base placeholder:text-muted",
          error ? "border-danger" : "border-line",
          className,
        )}
        {...rest}
      />
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  );
}
