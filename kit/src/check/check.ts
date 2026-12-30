import { parse } from '@babel/parser'
import type { Comment, File, Node } from '@babel/types'

import { rawColor, strictClass } from './classes.ts'
import type { Exception, Finding, Rule } from './finding.ts'

export type Options = { strict?: boolean }
export type Report = { findings: Finding[]; exceptions: Exception[] }

const controls: Record<string, string> = {
  button: 'Button',
  a: 'Button with `render={<a href="…" />}`',
  input: 'Input',
  textarea: 'Textarea',
  select: 'Select',
}
const inputs: Record<string, string> = {
  button: 'Button',
  submit: 'Button with `type="submit"`',
  reset: 'Button with `type="reset"`',
  checkbox: 'Checkbox',
  radio: 'Radio Group',
  range: 'Slider',
  date: 'Date Picker',
}
/** We have nothing for these, and nothing is better than a wrong name. */
const noneOfOurs = ['hidden', 'file', 'color', 'image']
const routers = /^(?:next\/link|react-router(?:-dom)?|@tanstack\/react-router|wouter)$/
const classCalls = /^(?:cn|cx|clsx|cva|twMerge|twJoin)$/
const colorAttributes = ['fill', 'stroke', 'color', 'stopColor', 'floodColor']

/** Reads one file of an app and says where it breaks a rule that code can prove. */
export function checkFile(file: string, source: string, { strict = false }: Options = {}): Report {
  const found: Finding[] = []
  const report = (line: number, rule: Rule, message: string) => {
    if (!found.some((other) => other.line === line && other.rule === rule && other.message === message)) {
      found.push({ file, line, rule, message })
    }
  }

  let comments: { line: number; text: string }[]
  if (file.endsWith('.css')) {
    comments = checkCss(source, report)
  } else {
    let tree: File
    try {
      tree = parse(source, { sourceType: 'module', plugins: ['typescript', 'jsx', 'decorators-legacy'] })
    } catch (error) {
      try {
        // `<T>value` is only allowed where there is no JSX.
        tree = parse(source, { sourceType: 'module', plugins: ['typescript', 'decorators-legacy'] })
      } catch {
        report(1, 'unreadable', `Can't read this file: ${error instanceof Error ? error.message : error}`)
        return { findings: found, exceptions: [] }
      }
    }
    checkCode(tree.program, strict, report)
    comments = (tree.comments ?? []).map((comment: Comment) => ({
      line: comment.loc?.end.line ?? 1,
      text: comment.value,
    }))
  }
  return applyExceptions(file, found, comments)
}

type Reporter = (line: number, rule: Rule, message: string) => void

function applyExceptions(file: string, found: Finding[], comments: { line: number; text: string }[]): Report {
  const exceptions: Exception[] = []
  let findings = found
  for (const { line, text } of comments) {
    const [, rule, reason = ''] = /^[\s*]*signalbox-ignore\s+([\w-]+)\s*:?\s*([\s\S]*?)[\s*]*$/.exec(text) ?? []
    if (!rule) continue
    const covers = (finding: Finding) => finding.rule === rule && (finding.line === line || finding.line === line + 1)
    if (!reason) {
      const message = `Say why ${rule} is switched off here: \`signalbox-ignore ${rule}: the reason\`.`
      findings = [...findings, { file, line, rule: 'no-reason', message }]
    } else if (!findings.some(covers)) {
      const message = `${rule} finds nothing here. Remove the comment.`
      findings = [...findings, { file, line, rule: 'unused-exception', message }]
    } else {
      findings = findings.filter((finding) => !covers(finding))
      exceptions.push({ file, line, rule, reason })
    }
  }
  return { findings: findings.sort((a, b) => a.line - b.line), exceptions }
}

function checkCss(source: string, report: Reporter) {
  const lineAt = (index: number) => source.slice(0, index).split('\n').length
  const comments = [...source.matchAll(/\/\*([\s\S]*?)\*\//g)].map((match) => ({
    line: lineAt(match.index + match[0].length),
    text: match[1] ?? '',
  }))
  const code = source.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))
  // A custom property is where a colour should be written out, so those are left alone.
  for (const match of code.matchAll(/(?<=[{;]\s*)([\w-]+)\s*:([^;{}]+)(?=[;}])/g)) {
    const problem = match[1]?.startsWith('--') ? undefined : rawColor(match[2] ?? '')
    if (problem) report(lineAt(match.index), problem.rule, problem.message)
  }
  return comments
}

function children(node: Node): Node[] {
  return Object.entries(node)
    .filter(([key]) => !/comments$|^loc$|^extra$/i.test(key))
    .flatMap(([, value]) => (Array.isArray(value) ? value : [value]))
    .filter((value): value is Node => typeof value?.type === 'string')
}
function walk(node: Node, visit: (node: Node, parents: Node[]) => void, parents: Node[] = []) {
  visit(node, parents)
  const next = [...parents, node]
  for (const child of children(node)) walk(child, visit, next)
}
const lineOf = (node: Node) => node.loc?.start.line ?? 1
const attributeName = (node: Node) =>
  node.type === 'JSXAttribute' && node.name.type === 'JSXIdentifier' ? node.name.name : undefined

const elementName = (node: Node) =>
  node.type === 'JSXElement' && node.openingElement.name.type === 'JSXIdentifier' ? node.openingElement.name.name : ''

/** The text pieces of a string or template, each with the line it is on. */
function texts(node: Node): { text: string; line: number }[] {
  if (node.type === 'StringLiteral') return [{ text: node.value, line: lineOf(node) }]
  if (node.type === 'TemplateElement') {
    return node.value.raw.split('\n').map((text, index) => ({ text, line: lineOf(node) + index }))
  }
  return []
}

function checkCode(program: Node, strict: boolean, report: Reporter) {
  const links = new Set<string>()
  const needField = new Set<string>()
  const overPage = new Set<string>()
  const composers = new Set<string>()
  const toolCalls = new Set<string>()
  const variables = new Map<string, Node>()
  walk(program, (node) => {
    if (node.type === 'ImportDeclaration' && routers.test(node.source.value)) {
      for (const { local, type, ...rest } of node.specifiers) {
        const imported = 'imported' in rest && rest.imported.type === 'Identifier' ? rest.imported.name : ''
        if (type === 'ImportDefaultSpecifier' || /^(?:Nav)?Link$/.test(imported)) links.add(local.name)
      }
    }
    if (
      node.type === 'ImportDeclaration' &&
      /\/ui\/(?:input|textarea|radio-group|select|combobox|date-picker)$/.test(node.source.value)
    ) {
      for (const { local } of node.specifiers) needField.add(local.name)
    }
    if (node.type === 'ImportDeclaration' && /\/ui\/(?:dialog|alert-dialog|drawer)$/.test(node.source.value)) {
      for (const { local, ...rest } of node.specifiers) {
        const imported = 'imported' in rest && rest.imported.type === 'Identifier' ? rest.imported.name : ''
        if (/^(?:Dialog|AlertDialog|Drawer)$/.test(imported)) overPage.add(local.name)
      }
    }
    if (node.type === 'ImportDeclaration' && /\/ui\/composer$/.test(node.source.value)) {
      for (const { local } of node.specifiers) composers.add(local.name)
    }
    if (node.type === 'ImportDeclaration' && /\/ui\/tool-call$/.test(node.source.value)) {
      for (const { local } of node.specifiers) toolCalls.add(local.name)
    }
    if (node.type === 'VariableDeclarator' && node.id.type === 'Identifier' && node.init) {
      variables.set(node.id.name, node.init)
    }
    if (node.type === 'FunctionDeclaration' && node.id) variables.set(node.id.name, node)
  })

  /** Every class in an expression, and in the variables it uses. */
  const checkClasses = (from: Node, seen = new Set<Node>()) => {
    if (seen.has(from)) return
    seen.add(from)
    walk(from, (node, parents) => {
      if (node.type === 'Identifier') {
        const parent = parents.at(-1)
        const isKey = parent?.type === 'MemberExpression' && parent.property === node && !parent.computed
        const value = isKey ? undefined : variables.get(node.name)
        if (value && !/Function/.test(value.type)) checkClasses(value, seen)
      }
      for (const { text, line } of texts(node)) {
        for (const name of text.split(/\s+/)) {
          const problem = strictClass(name)
          if (problem) report(line, problem.rule, problem.message)
        }
      }
    })
  }

  walk(program, (node, parents) => {
    if (node.type === 'JSXOpeningElement' && node.name.type === 'JSXIdentifier') {
      const inRender = parents.some((parent) => attributeName(parent) === 'render')
      const use = inRender ? undefined : betterThan(node.name.name, node, links)
      if (use) report(lineOf(node), 'plain-control', `An agent can't find a plain \`<${node.name.name}>\`. Use ${use}.`)
      if (needField.has(node.name.name) && isNameless(node, parents)) {
        report(lineOf(node), 'no-label', `This ${node.name.name} has no name. Put it in a Field with a \`label\`.`)
      }
      if (overPage.has(node.name.name)) {
        // The last parent is the dialog itself.
        const around = parents.slice(0, -1).find((parent) => overPage.has(elementName(parent)))
        if (around) {
          report(
            lineOf(node),
            'nested-dialog',
            `This ${node.name.name} opens from inside a ${elementName(around)}. Close that one first, or put the question inside it.`,
          )
        }
      }
      if (composers.has(node.name.name)) {
        const names = node.attributes.map(attributeName)
        const isSpread = node.attributes.some(({ type }) => type === 'JSXSpreadAttribute')
        if (names.includes('replying') && !names.includes('onStop') && !isSpread) {
          report(
            lineOf(node),
            'no-stop',
            'This Composer shows Stop while the agent replies. Set `onStop`, so it does something.',
          )
        }
      }
      if (toolCalls.has(node.name.name)) {
        const names = node.attributes.map(attributeName)
        const isSpread = node.attributes.some(({ type }) => type === 'JSXSpreadAttribute')
        const missing = ['stop', 'onPress'].filter((name) => !names.includes(name))
        if (names.includes('run') && missing.length && !isSpread) {
          const props = missing.map((name) => `\`${name}\``).join(' and ')
          report(lineOf(node), 'half-run', `This ToolCall has a Run and no ${props}, so nobody can answer it here.`)
        }
      }
      if (strict && node.name.name === 'div') {
        const use = layoutOf(node)
        if (use)
          report(
            lineOf(node),
            'layout-div',
            `This \`<div>\` lays things out. Use ${use}, and \`render\` for another element.`,
          )
      }
    }

    const attribute = attributeName(node)
    if (node.type === 'JSXAttribute' && node.value) {
      if (strict && /^(?:\w+C|c)lassName$/.test(attribute ?? '')) checkClasses(node.value)
      if (attribute === 'style' || colorAttributes.includes(attribute ?? '')) {
        walk(node.value, (part) => {
          for (const { text, line } of texts(part)) {
            const problem = rawColor(text)
            if (problem) report(line, problem.rule, problem.message)
          }
        })
      }
    }
    // A colour in a class such as bg-[#fff] is one wherever the class is kept.
    for (const { text, line } of texts(node)) {
      for (const name of text.split(/\s+/)) {
        const problem = /-\[[^\]]+\]/.test(name) ? rawColor(name) : undefined
        if (problem) report(line, problem.rule, problem.message)
      }
    }

    if (node.type === 'CallExpression' && node.callee.type === 'Identifier') {
      if (strict && classCalls.test(node.callee.name)) for (const part of node.arguments) checkClasses(part)
      if (/^(?:createAgent|registerTools)$/.test(node.callee.name)) {
        for (const options of node.arguments) checkAllow(options, variables, report)
      }
    }
  })
}

/** The component that lays things out the way this `<div>` does. */
function layoutOf(node: Node & { type: 'JSXOpeningElement' }) {
  const names: string[] = []
  for (const attribute of node.attributes) {
    if (attributeName(attribute) !== 'className') continue
    walk(attribute, (part) => names.push(...texts(part).flatMap(({ text }) => text.split(/\s+/))))
  }
  const last = names.map((name) => name.split(':').at(-1))
  if (last.some((name) => name === 'grid' || name === 'inline-grid')) return 'Grid'
  if (last.some((name) => name === 'flex' || name === 'inline-flex')) return 'Stack'
}

function betterThan(tag: string, node: Node & { type: 'JSXOpeningElement' }, links: Set<string>) {
  if (links.has(tag)) return `Button with \`render={<${tag} … />}\``
  if (tag !== 'input') return Object.hasOwn(controls, tag) ? controls[tag] : undefined
  const type = node.attributes.find((attribute) => attributeName(attribute) === 'type')
  if (type?.type !== 'JSXAttribute' || type.value?.type !== 'StringLiteral') return controls.input
  if (noneOfOurs.includes(type.value.value)) return
  return inputs[type.value.value] ?? controls.input
}

/**
 * True only where nothing can name this control: on the way up to its form there is no Field, no label
 * and no component that could hold one.
 */
function isNameless(node: Node & { type: 'JSXOpeningElement' }, parents: Node[]) {
  const named = node.attributes.some(
    (attribute) =>
      attribute.type === 'JSXSpreadAttribute' ||
      /^(?:aria-label(?:ledby)?|names)$/.test(attribute.name.name.toString()),
  )
  if (named) return false
  // The last parent is the control itself.
  for (const parent of parents.slice(0, -1).reverse()) {
    if (parent.type !== 'JSXElement') continue
    const tag = elementName(parent)
    if (tag === 'form') return true
    if (tag === 'label' || !/^(?:[a-z]|Stack$|Grid$)/.test(tag)) return false
  }
  return false
}

/** UI SDK takes an `allow` that returns true as the person's own yes (ADR 0004). */
function checkAllow(options: Node, variables: Map<string, Node>, report: Reporter) {
  if (options.type === 'Identifier') options = variables.get(options.name) ?? options
  if (options.type !== 'ObjectExpression') return
  for (const property of options.properties) {
    if (property.type === 'SpreadElement' || property.key.type !== 'Identifier' || property.key.name !== 'allow')
      continue
    let answer: Node | undefined = property.type === 'ObjectMethod' ? property : property.value
    if (answer.type === 'Identifier') answer = variables.get(answer.name)
    if (!answer || !('params' in answer) || !('body' in answer) || readsConfirm(answer)) continue
    report(
      lineOf(property),
      'unasked-person',
      'This `allow` never reads `step.confirm`, so an agent can approve for a person. Return `step.confirm ? askThePerson(step.confirm) : true`.',
    )
  }
}

/** True unless it is certain that `confirm` is never looked at. */
function readsConfirm(answer: Node) {
  if (!('params' in answer) || !('body' in answer)) return true
  if (answer.body && 'type' in answer.body && answer.body.type === 'BooleanLiteral' && !answer.body.value) return true
  const [step] = answer.params as Node[]
  const name = step?.type === 'Identifier' ? step.name : undefined
  let reads = false
  walk(answer, (node, parents) => {
    const parent = parents.at(-1)
    if (node.type === 'Identifier' && node.name === 'confirm') {
      // The browser's own confirm() is something else.
      reads ||= !(parent?.type === 'CallExpression' && parent.callee === node)
    }
    if (node.type === 'RestElement' && parents.at(-1) === step) reads = true
    // The whole step is handed on, so whoever gets it may read it.
    if (name && node.type === 'Identifier' && node.name === name && node !== step) {
      reads ||= !(parent?.type === 'MemberExpression' && parent.object === node && !parent.computed)
    }
  })
  return reads
}
