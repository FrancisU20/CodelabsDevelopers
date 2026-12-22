import type { CodeGenerator } from "./code-generator";
import { csharpGenerator } from "./csharp-generator";
import { curlGenerator } from "./curl-generator";
import { javaGenerator } from "./java-generator";
import { javascriptGenerator } from "./javascript-generator";
import { phpGenerator } from "./php-generator";
import { pythonGenerator } from "./python-generator";
import { typescriptGenerator } from "./typescript-generator";

export const CODE_GENERATORS: readonly [CodeGenerator, ...CodeGenerator[]] = [
  curlGenerator,
  javascriptGenerator,
  typescriptGenerator,
  pythonGenerator,
  phpGenerator,
  csharpGenerator,
  javaGenerator,
];
