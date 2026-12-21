import { useRef, useState } from "react";

const CONFIRMATION_MS = 1600;

export const CopyButton = ({ text }: { readonly text: string }) => {
  const [isCopied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), CONFIRMATION_MS);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="min-h-8 rounded-md px-2.5 text-xs font-medium text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
    >
      <span aria-live="polite">{isCopied ? "Copiado" : "Copiar"}</span>
    </button>
  );
};
