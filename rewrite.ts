import { assert } from "@std/assert";
import { Project, ts } from "jsr:@ts-morph/ts-morph";

const proj = new Project();
const srcs = proj.addSourceFilesAtPaths(["./src/**/*.ts"]);
const deps = proj.resolveSourceFileDependencies();

console.log(deps.map((dep) => dep.getFilePath()));

let num = 0;
const NODE_BUILTINS = new Set([
  "fs",
  "path",
  "util",
]);

for (const src of srcs) {
  src.transform((trav) => {
    const n = trav.visitChildren();
    num++;

    if (ts.isImportDeclaration(n)) {
      assert(ts.isStringLiteral(n.moduleSpecifier));
      return trav.factory.createImportDeclaration(
        n.modifiers,
        n.importClause,
        trav.factory.createStringLiteral(
          transformSpec(n.moduleSpecifier.text),
          true,
        ),
        n.attributes,
      );
    }

    if (ts.isExportDeclaration(n) && n.moduleSpecifier !== undefined) {
      assert(ts.isStringLiteral(n.moduleSpecifier));
      return trav.factory.createExportDeclaration(
        n.modifiers,
        n.isTypeOnly,
        n.exportClause,
        trav.factory.createStringLiteral(
          transformSpec(n.moduleSpecifier.text),
          true,
        ),
        n.attributes,
      );
    }

    // if (ts.isNumericLiteral(node)) {
    //     const incrementedValue = parseInt(node.text, 10) + 1;
    //     return traversal.factory.createNumericLiteral(incrementedValue.toString());
    //   }

    return n;
  });

  await src.save();
}

console.log({ num });

function transformSpec(spec: string): string {
  if (spec === "prettier") {
    return "../not-prettier.ts";
  }
  if (spec === "." || spec === "./") {
    return "./index.ts";
  }
  if (spec.startsWith("./")) {
    if (!spec.endsWith(".ts")) {
      return spec + ".ts";
    }
  } else {
    if (NODE_BUILTINS.has(spec)) {
      return "node:" + spec;
    }

    // if (!(spec.startsWith("node:") || spec.startsWith("npm:"))) {
    //   if (NODE_BUILTINS.has(spec)) {
    //     return "node:" + spec;
    //   } else {
    //     return "npm:" + spec;
    //   }
    // }
  }
  return spec;
}
