// @ts-check
import {isTok, tokenStr, I, F, INT8, P31, S, Unsupported} from "./frontend-base.mjs";

/** @typedef {import("./frontend-types.ts").ValueExpr} ValueExpr */
/** @typedef {typeof import("./frontend.mjs").convert} Convert */

const ARITH_KINDS = ["i", "int8", "p", "f", "c", "string", "n", "x"];

// ADD / SUBTRACT / MULTIPLY / DIVIDE and a op= b: a = a op ( b ). As in an
// assignment expression, the target takes part in choosing the calculation
// type. Character operands and packed targets calculate in packed decimal;
// an x field enters as an integer.
/**
 * @param {ValueExpr} target @param {ValueExpr} operand @param {string} op
 * @param {string} what @param {string} text @param {Convert} convert
 * @returns {import("./frontend-types.ts").FrontendStmt}
 */
export function arithAssign(target, operand, op, what, text, convert) {
  const kinds = [target.type.k, operand.type.k];
  if (!kinds.every((k) => ARITH_KINDS.includes(k))) throw new Unsupported(`${what} types ${kinds.join(" and ")}: ${text}`);
  const calc = kinds.includes("f") ? F
    : kinds.some((k) => ["p", "c", "string", "n"].includes(k)) ? P31
      : kinds.includes("int8") ? INT8 : I;
  return {s: "assign", target, value: convert({e: "bin", op, l: convert(target, calc), r: convert(operand, calc), type: calc}, target.type)};
}

// The operator of `target op source` (keyword documentation, "Calculation
// Assignments"): abaplint lexes += and -= as two tokens, so it is the text
// between target and source. "" for MOVE ... TO.
/**
 * @param {import("./frontend-types.ts").SyntaxNode[]} kids
 * @param {import("./frontend-types.ts").SyntaxNode} target @param {import("./frontend-types.ts").SyntaxNode} src
 * @returns {string}
 */
export function assignOperator(kids, target, src) {
  const at = kids.indexOf(target);
  const to = kids.indexOf(src);
  return at >= 0 && at < to ? kids.slice(at + 1, to).map((c) => (isTok(c) ? tokenStr(c) : " ")).join("") : "";
}

// a += b, -=, *=, /= as ADD b TO a and the rest; a &&= b is a = a && b into
// a c or string target. null for = and ?=; any other operator is refused
// rather than compiled as a plain assignment.
/**
 * @param {string} op @param {ValueExpr} target @param {() => ValueExpr} operand
 * @param {string} text @param {Convert} convert
 * @returns {import("./frontend-types.ts").FrontendStmt | null}
 */
export function calcAssignment(op, target, operand, text, convert) {
  if (op === "=" || op === "?=" || op === "") return null;
  if (op === "&&=") {
    if (target.type.k !== "c" && target.type.k !== "string") throw new Unsupported(`&&= into a ${target.type.k}`);
    return {s: "assign", target, value: convert({e: "concat", l: convert(target, S), r: convert(operand(), S), type: S}, target.type)};
  }
  if (["+=", "-=", "*=", "/="].includes(op)) return arithAssign(target, operand(), op[0], "calculation assignment", text, convert);
  throw new Unsupported(`assignment operator ${op}: ${text}`);
}
