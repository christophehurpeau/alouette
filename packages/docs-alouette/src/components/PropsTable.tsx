import { Code, Paragraph, Text } from "alouette";
import type { ReactNode } from "react";

export interface PropDoc {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface ComponentDoc {
  name: string;
  description: string;
  props: PropDoc[];
}

export interface PropsTableProps {
  /** What `virtual:alouette-props/<file>` exports: every component of a file. */
  components: ComponentDoc[];
  name: string;
}

/** The props of a component, read from its TypeScript types and JSDoc. */
export function PropsTable({ components, name }: PropsTableProps): ReactNode {
  const component = components.find((candidate) => candidate.name === name);
  if (!component) throw new Error(`No component named "${name}"`);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] table-fixed border-collapse">
        <thead>
          <tr>
            <th className="w-1/4 border-b border-muted py-xs pr-m text-left">
              <Text className="font-body-bold text-sm">Prop</Text>
            </th>
            <th className="w-1/4 border-b border-muted py-xs pr-m text-left">
              <Text className="font-body-bold text-sm">Type</Text>
            </th>
            <th className="border-b border-muted py-xs text-left">
              <Text className="font-body-bold text-sm">Description</Text>
            </th>
          </tr>
        </thead>
        <tbody>
          {component.props.map((prop) => (
            <tr key={prop.name}>
              <td className="border-b border-muted py-xs pr-m align-top">
                <Text className="text-sm">
                  <Code>{prop.name}</Code>
                  {prop.required ? " *" : null}
                </Text>
              </td>
              <td className="border-b border-muted py-xs pr-m align-top">
                <Text className="font-mono text-xs text-muted wrap-anywhere">
                  {prop.type}
                </Text>
              </td>
              <td className="border-b border-muted py-xs align-top">
                {/* JSDoc wraps its lines freely: collapse them, as HTML does. */}
                <Paragraph className="text-sm web:whitespace-normal">
                  {prop.description}
                </Paragraph>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
