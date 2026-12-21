import { contract } from "@/composition/contract";

export const dynamic = "force-static";

export const GET = () => Response.json(contract.document);
