import { CodeEditor } from "alouette-editor";
import { type ReactNode, useState } from "react";

export function CodeEditorExample(): ReactNode {
  const [code, setCode] = useState(
    'export function greet(name: string): string {\n  return "Hello " + name;\n}\n',
  );

  return (
    <CodeEditor
      lineNumbers
      aria-label="greet.ts"
      language="typescript"
      value={code}
      onChange={setCode}
    />
  );
}
