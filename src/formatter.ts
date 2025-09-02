import { format as prettify } from "npm:prettier";
import { Options } from "./index.ts";

export async function format(code: string, options: Options): Promise<string> {
  if (!options.format) {
    return code;
  }
  return prettify(code, { parser: "typescript", ...options.style });
}
