import { createContext } from "react";
import type { OperationView } from "./operation-view";

export const OperationContext = createContext<OperationView | null>(null);
