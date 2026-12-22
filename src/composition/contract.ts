import { join } from "node:path";
import type { ContractChannel } from "@/contract/contract-channel";
import { directoryContractSource } from "@/contract/directory-contract-source";
import { loadContract } from "@/contract/load-contract";

const DEFAULT_CHANNEL: ContractChannel = "provisional";
const DEFAULT_DIRECTORY = join(process.cwd(), "contract", DEFAULT_CHANNEL);

const directory = process.env.CONTRACT_DIRECTORY ?? DEFAULT_DIRECTORY;
const channel = (process.env.CONTRACT_CHANNEL ?? DEFAULT_CHANNEL) as ContractChannel;

export const contract = await loadContract(directoryContractSource(directory), channel);
