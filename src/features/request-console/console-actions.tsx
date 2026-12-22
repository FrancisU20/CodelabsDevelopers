import { buttonVariants } from "fumadocs-ui/components/ui/button";
import { REQUEST_CONSOLE_COPY } from "./request-console-copy";

type ConsoleActionsProps = { readonly onRun: () => void; readonly onReset: () => void };

export const ConsoleActions = ({ onRun, onReset }: ConsoleActionsProps) => (
  <div className="flex gap-2">
    <button type="button" onClick={onRun} className={buttonVariants({ variant: "primary", className: "min-h-9 px-4 hover:bg-brand-hover!" })}>
      {REQUEST_CONSOLE_COPY.run}
    </button>
    <button type="button" onClick={onReset} className={buttonVariants({ variant: "ghost", className: "min-h-9 px-3" })}>
      {REQUEST_CONSOLE_COPY.reset}
    </button>
  </div>
);
