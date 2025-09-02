import { assert } from "@std/assert";
import { Project, ts } from "jsr:@ts-morph/ts-morph";

const proj = new Project();
const srcs = proj.addSourceFilesAtPaths(["./src/**/*.ts"]);
const deps = proj.resolveSourceFileDependencies();

console.log(deps.map((dep) => dep.getFilePath()));

let num = 0;

for (const src of srcs) {
  src.transform((trav) => {
    const n = trav.visitChildren();
    num++;

    // n.getSourceFile

    if (ts.isImportDeclaration(n)) {
      assert(ts.isStringLiteral(n.moduleSpecifier));
      const spec = n.moduleSpecifier.text;

      // ts.isStringLiteral
      console.log(n.getSourceFile().fileName, spec);

      let newSpec = spec;
      if (spec === ".") {
        newSpec = "./index.ts";
      }

      return trav.factory.createImportDeclaration(
        n.modifiers,
        n.importClause,
        trav.factory.createStringLiteral(newSpec, true),
        n.attributes,
      );
    }

    // if (ts.isNumericLiteral(node)) {
    //     const incrementedValue = parseInt(node.text, 10) + 1;
    //     return traversal.factory.createNumericLiteral(incrementedValue.toString());
    //   }

    return n;
  });
}

console.log({ num });
