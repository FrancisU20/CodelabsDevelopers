import { createDynamicCodeBlock } from "fumadocs-ui/components/dynamic-codeblock.core";
import { codeHighlighter } from "./code-highlighter";

export const CodeBlock = createDynamicCodeBlock({ highlighter: codeHighlighter });
