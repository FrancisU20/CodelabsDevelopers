import { REQUEST_CONSOLE_COPY } from "./request-console-copy";

const FIRST_CLIENT_ERROR = 400;
const FIRST_SERVER_ERROR = 500;

const statusColor = (status: number): string => {
  if (status >= FIRST_SERVER_ERROR) return "bg-red-400";
  if (status >= FIRST_CLIENT_ERROR) return "bg-amber-300";
  return "bg-emerald-400";
};

export const ResponseStatus = ({ status }: { readonly status: number }) => (
  <span className="flex items-center gap-2 font-mono text-sm font-medium">
    <span aria-hidden className={`size-2 rounded-full ${statusColor(status)}`} />
    HTTP {status}
    <span className="font-sans text-xs font-normal opacity-80">{REQUEST_CONSOLE_COPY.simulated}</span>
  </span>
);
