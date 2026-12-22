import { contract } from "@/composition/contract";
import { createPostmanCollection } from "@/generation/postman/create-postman-collection";

export const dynamic = "force-static";

export const GET = () => Response.json(createPostmanCollection(contract));
