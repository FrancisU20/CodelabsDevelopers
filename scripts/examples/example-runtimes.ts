import type { ExampleRuntime } from "./example-runtime";

export const EXAMPLE_RUNTIMES: Readonly<Record<string, ExampleRuntime>> = {
  curl: { file: "example.sh", probe: ["curl", "--version"], run: ["bash"] },
  javascript: { file: "example.mjs", probe: ["node", "--version"], run: ["node"] },
  typescript: { file: "example.mts", probe: ["tsx", "--version"], run: ["tsx"] },
  python: { file: "example.py", probe: ["python3", "-c", "import requests"], run: ["python3"] },
  php: { file: "example.php", probe: ["php", "-r", "exit(extension_loaded('curl') ? 0 : 1);"], run: ["php"] },
  csharp: { file: "example.cs", probe: ["dotnet", "--version"], run: ["dotnet", "run"] },
  java: { file: "Example.java", probe: ["java", "--version"], run: ["java"] },
};
