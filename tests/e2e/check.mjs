export function check(name, passed, detail = "") {
  console.log(`${passed ? "  pass" : "  FAIL"}  ${name}${passed ? "" : `  ${detail}`}`);
  if (!passed) process.exitCode = 1;
}
