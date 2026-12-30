import ts from 'typescript'
import { expect, test } from 'vitest'

test('a strict app without types of its own for CSS can import the style sheet', () => {
  const app = `${import.meta.dirname}/app.ts`
  const options = {
    strict: true, noEmit: true, noUncheckedSideEffectImports: true, types: [],
    module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
  }
  const host = ts.createCompilerHost(options)
  const { getSourceFile, fileExists } = host
  host.fileExists = (file) => file === app || fileExists(file)
  host.getSourceFile = (file, target) => (file === app ? ts.createSourceFile(file, "import 'paperglass/styles.css'", target) : getSourceFile(file, target))
  const problems = ts.getPreEmitDiagnostics(ts.createProgram([app], options, host))
  expect(problems.map(({ code, messageText }) => [code, messageText])).toEqual([])
})
