import type { ContractChannel } from "@/contract/contract-channel";
import type { ContractManifest } from "@/contract/contract-manifest";

const CHANNEL_LABELS: Readonly<Record<ContractChannel, string>> = {
  provisional: "contrato provisional",
  preview: "vista previa",
  production: "producción",
};

export const ContractStamp = ({ manifest }: { readonly manifest: ContractManifest }) => (
  <p className="mt-3 text-xs text-fd-muted-foreground">
    API {manifest.apiVersion}, {CHANNEL_LABELS[manifest.channel]}
  </p>
);
