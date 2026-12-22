import type { ReactNode } from "react";
import { isReleased } from "./site";

export const PreviewOnly = ({ children }: { readonly children: ReactNode }) => (isReleased ? null : children);
