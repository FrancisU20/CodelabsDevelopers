import { readdir, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { parse } from "yaml";
import type { ContractReference } from "./contract-reference";
import type { Guide } from "./guide";

const EXTENSION = ".mdx";
const FRONTMATTER = /^---\n([\s\S]*?)\n---\n/;

const readGuide = async (directory: string, file: string): Promise<Guide> => {
  const [, header = ""] = FRONTMATTER.exec(await readFile(join(directory, file), "utf8")) ?? [];
  const { contractRefs = [] } = parse(header) as { contractRefs?: readonly ContractReference[] };
  return { name: basename(file, EXTENSION), references: contractRefs };
};

export const readGuides = async (directory: string): Promise<Guide[]> => {
  const files = (await readdir(directory)).filter((file) => file.endsWith(EXTENSION)).sort();
  return Promise.all(files.map((file) => readGuide(directory, file)));
};
