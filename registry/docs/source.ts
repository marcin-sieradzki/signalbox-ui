import { dirname, resolve } from 'node:path'

import ts from 'typescript'

export type Prop = { name: string; type: string; default: string; required: boolean; description: string; ours: boolean }
export type Example = { name: string; title: string; description: string; code: string }

/** Everything TypeScript knows about some files, or what is wrong with them. */
export function readSource(tsconfig: string, files: string[]) {
  const config = ts.readConfigFile(tsconfig, ts.sys.readFile)
  const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, dirname(tsconfig))
  const program = ts.createProgram(files, options)
  const checker = program.getTypeChecker()
  const file = (path: string) => {
    const found = program.getSourceFile(resolve(path))
    if (!found) throw new Error(`Can't read ${path}`)
    return found
  }
  const text = (symbol: ts.Symbol) => ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim()

  return {
    problems: () =>
      ts.getPreEmitDiagnostics(program).map((problem) => {
        const line = problem.file?.getLineAndCharacterOfPosition(problem.start ?? 0).line
        const where = problem.file ? `${problem.file.fileName}:${(line ?? 0) + 1} ` : ''
        return where + ts.flattenDiagnosticMessageText(problem.messageText, '\n')
      }),

    /** The props of a component: ours and UI SDK's. What every HTML element takes is left out. */
    props(path: string, component: string): Prop[] {
      const source = file(path)
      const exported = checker.getExportsOfModule(checker.getSymbolAtLocation(source)!)
      const type = exported.find((symbol) => symbol.name === `${component}Props`)
      if (!type) throw new Error(`${path} doesn't export ${component}Props`)

      const defaults = new Map<string, string>()
      const visit = (node: ts.Node) => {
        if (ts.isFunctionDeclaration(node) && node.name?.text === component) {
          const pattern = node.parameters[0]?.name
          if (pattern && ts.isObjectBindingPattern(pattern)) {
            for (const { name, propertyName, initializer } of pattern.elements) {
              if (initializer) defaults.set((propertyName ?? name).getText(), initializer.getText().replaceAll("'", ''))
            }
          }
        }
      }
      source.forEachChild(visit)

      return checker
        .getDeclaredTypeOfSymbol(type)
        .getProperties()
        .filter((prop) =>
          prop.declarations?.some(({ parent }) => !/@types|node_modules\/typescript/.test(parent.getSourceFile().fileName)),
        )
        .map((prop) => {
          const required = !(prop.flags & ts.SymbolFlags.Optional)
          const value = checker.getTypeOfSymbolAtLocation(prop, source)
          const tag = prop.getJsDocTags(checker).find(({ name }) => name === 'default')
          const written = prop.declarations?.find((node) => node.getSourceFile() === source)
          // As it stands in our own code: written out in full, `ReactNode` is ten types long.
          const inOurCode = prop.declarations?.find((node) => !node.getSourceFile().isDeclarationFile)
          const type =
            inOurCode && ts.isPropertySignature(inOurCode) && inOurCode.type
              ? inOurCode.type.getText()
              : checker.typeToString(
                  required ? value : checker.getNonNullableType(value),
                  source,
                  ts.TypeFormatFlags.NoTruncation,
                )
          return {
            name: prop.name,
            type: type.replace(/import\("[^"]+"\)\./g, '').replaceAll('"', "'"),
            ours: Boolean(written),
            default: defaults.get(prop.name) ?? ts.displayPartsToString(tag?.text).trim(),
            required,
            description: text(prop).replace(/\s*\n\s*/g, ' '),
          }
        })
        .sort((a, b) => Number(b.ours) - Number(a.ours))
    },

    /** Every exported example, with the code inside its `return` when that is all there is. */
    examples(path: string): Example[] {
      const source = file(path)
      return checker.getExportsOfModule(checker.getSymbolAtLocation(source)!).map((symbol) => {
        const node = symbol.valueDeclaration
        if (!node || !ts.isFunctionDeclaration(node)) throw new Error(`${symbol.name} in ${path} is not a function`)
        const only = node.body?.statements.length === 1 ? node.body.statements[0] : undefined
        const jsx = only && ts.isReturnStatement(only) ? only.expression : undefined
        return {
          name: symbol.name,
          title: symbol.name.replace(/(?<=[a-z])[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`),
          description: text(symbol),
          code: outdent(jsx ? inner(jsx).getFullText(source) : node.getText(source)),
        }
      })
    },
  }
}

/** What stands between the brackets, and inside a fragment. */
function inner(node: ts.Expression): ts.Node {
  if (ts.isParenthesizedExpression(node)) return inner(node.expression)
  return node
}

function outdent(code: string) {
  const lines = code.replace(/^\s*\n|\s+$/g, '').split('\n')
  if (lines[0]?.trim() === '<>' && lines.at(-1)?.trim() === '</>') {
    lines.shift()
    lines.pop()
  }
  const depth = Math.min(...lines.filter((line) => line.trim()).map((line) => /^ */.exec(line)?.[0].length ?? 0))
  return lines.map((line) => line.slice(depth)).join('\n')
}
