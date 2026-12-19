"use client";

import { useFormStatus } from "react-dom";

interface SubmitButtonProps {
  idleText: string;
  pendingText?: string;
  className?: string;
  title?: string;
  children?: React.ReactNode;
}

export function SubmitButton({
  idleText,
  pendingText = "Memproses...",
  className = "",
  title,
  children,
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      title={title}
      className={`${className} disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      {children ?? (pending ? pendingText : idleText)}
    </button>
  );
}
