/** Text from a rules file or a type, with its `code` set as code. */
export function Prose({ children }: { children: string }) {
  return children.split('`').map((part, index) =>
    index % 2 ? (
      <code key={index} className="font-code text-sm wrap-anywhere">
        {part}
      </code>
    ) : (
      part
    ),
  )
}
