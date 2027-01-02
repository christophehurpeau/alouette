import { Text } from "alouette";
import type { ElementType, ReactNode } from "react";
import { mdxComponents } from "../../theme/mdxComponents.tsx";

export interface PropDoc {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface ComponentDoc {
  name: string;
  props: PropDoc[];
}

export interface PropsTableProps {
  /** `generated/props/<file>.json`: every component of a source file. */
  components: ComponentDoc[];
  name: string;
}

interface PropDescriptionProps {
  code: ElementType<{ children: string }>;
  children: string;
}

/** A JSDoc wraps its lines freely, and marks its code as markdown does. */
function PropDescription({
  code: Code,
  children,
}: PropDescriptionProps): ReactNode {
  return children
    .replaceAll(/\s+/g, " ")
    .split("`")
    .map((part, index) =>
      index % 2 === 1 ? <Code key={index}>{part}</Code> : part,
    );
}

interface PropCellProps {
  children: ReactNode;
}

/** Below `md`, the cells of a prop are stacked: three columns do not fit. */
function PropCell({ children }: PropCellProps): ReactNode {
  return (
    <td className="block py-xxs align-top md:table-cell md:border-b md:border-border-muted md:py-xs md:pr-m md:last:pr-0">
      <Text className="select-auto whitespace-normal text-sm">{children}</Text>
    </td>
  );
}

interface PropHeaderProps {
  children: string;
}

function PropHeader({ children }: PropHeaderProps): ReactNode {
  return (
    <th className="border-b border-border-sharp py-xs pr-m text-left last:pr-0">
      <Text className="font-body-bold text-sm">{children}</Text>
    </th>
  );
}

/** The props of a component, read from its TypeScript types and JSDoc. */
export function PropsTable({ components, name }: PropsTableProps): ReactNode {
  const component = components.find((candidate) => candidate.name === name);
  if (!component) throw new Error(`No component named "${name}"`);

  const isMarkdown = import.meta.env.SSG_MD === true;
  const Code = isMarkdown ? "code" : mdxComponents.code;
  const Cell = isMarkdown ? "td" : PropCell;
  const Header = isMarkdown ? "th" : PropHeader;

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead className="hidden md:table-header-group">
          <tr>
            <Header>Prop</Header>
            <Header>Type</Header>
            <Header>Description</Header>
          </tr>
        </thead>
        <tbody>
          {component.props.map((prop) => (
            <tr
              key={prop.name}
              className="block border-b border-border-muted py-xs md:table-row md:border-0"
            >
              <Cell>
                <Code>{prop.name}</Code>
                {prop.required ? " (required)" : null}
              </Cell>
              <Cell>
                <Code>{prop.type}</Code>
              </Cell>
              <Cell>
                <PropDescription code={Code}>
                  {prop.description}
                </PropDescription>
              </Cell>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
