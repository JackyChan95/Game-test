import * as fs from 'fs';
import * as path from 'path';
import ts from 'typescript';

// React's rules of hooks, checked statically: a component or hook must call
// every hook on every render, so none may come after an early return. (A sheet
// that returns null until something is picked, then calls one more hook,
// crashes the moment it opens: the whole screen goes blank.)

const ROOT = path.resolve(__dirname, '../../..');
const DIRS = ['src/ui', 'app'].map((d) => path.join(ROOT, d));

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (f === '__tests__' || f.startsWith('.')) continue;
    if (fs.statSync(p).isDirectory()) out.push(...sourceFiles(p));
    else if (/\.tsx?$/.test(f)) out.push(p);
  }
  return out;
}

const isFunction = (n: ts.Node) => ts.isFunctionDeclaration(n) || ts.isFunctionExpression(n) || ts.isArrowFunction(n);

function isHookCall(n: ts.Node): boolean {
  if (!ts.isCallExpression(n)) return false;
  const e = n.expression;
  return (ts.isIdentifier(e) && /^use[A-Z]/.test(e.text)) || (ts.isPropertyAccessExpression(e) && /^use[A-Z]/.test(e.name.text));
}

/** The first hook called directly in this statement (not inside a nested function). */
function hookIn(node: ts.Node): ts.Node | null {
  let found: ts.Node | null = null;
  const visit = (n: ts.Node) => {
    if (found || (n !== node && isFunction(n))) return;
    if (isHookCall(n)) found = n;
    else ts.forEachChild(n, visit);
  };
  visit(node);
  return found;
}

function returnsIn(node: ts.Node): boolean {
  let found = false;
  const visit = (n: ts.Node) => {
    if (found || isFunction(n)) return;
    if (ts.isReturnStatement(n)) found = true;
    else ts.forEachChild(n, visit);
  };
  visit(node);
  return found;
}

/** A component (Capitalised) or hook (useX), declared as a function, an arrow, or wrapped in memo(). */
function componentName(n: ts.Node): string | null {
  if (ts.isFunctionDeclaration(n) && n.name) return n.name.text;
  if (!(ts.isArrowFunction(n) || ts.isFunctionExpression(n))) return null;
  let p: ts.Node = n.parent;
  if (ts.isCallExpression(p) && ts.isIdentifier(p.expression) && p.expression.text === 'memo') p = p.parent;
  return ts.isVariableDeclaration(p) && ts.isIdentifier(p.name) ? p.name.text : null;
}

function hooksAfterReturn(file: string): string[] {
  const text = fs.readFileSync(file, 'utf8');
  const src = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const problems: string[] = [];
  const visit = (n: ts.Node) => {
    const name = componentName(n);
    const body = (n as ts.FunctionLikeDeclaration).body;
    if (name && /^(use[A-Z]|[A-Z])/.test(name) && body && ts.isBlock(body)) {
      let returned = false;
      for (const stmt of body.statements) {
        const hook = returned ? hookIn(stmt) : null;
        if (hook) {
          const { line } = src.getLineAndCharacterOfPosition(hook.getStart());
          problems.push(`${path.relative(ROOT, file)}:${line + 1} ${name}: ${hook.getText().slice(0, 50)}`);
        }
        if (ts.isReturnStatement(stmt) || (ts.isIfStatement(stmt) && returnsIn(stmt))) returned = true;
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(src);
  return problems;
}

describe('rules of hooks', () => {
  it('no component calls a hook after an early return', () => {
    const problems = DIRS.flatMap(sourceFiles).flatMap(hooksAfterReturn);
    expect(problems).toEqual([]);
  });

  it('the check would have caught the keepsake sheet bug', () => {
    const file = path.join(ROOT, 'src/ui/__tests__/hooks.fixture.tsx');
    fs.writeFileSync(
      file,
      'export function Sheet({ id }: { id: string | null }) {\n  const a = useA();\n  if (!id) return null;\n  const b = useB();\n  return a + b;\n}\n',
    );
    try {
      expect(hooksAfterReturn(file)).toHaveLength(1);
    } finally {
      fs.unlinkSync(file);
    }
  });
});
