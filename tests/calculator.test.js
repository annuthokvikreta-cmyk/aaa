import assert from "node:assert/strict";
import { CalculatorEngine } from "../calculator-core.js";

function runTest(name, fn) {
  try {
    fn();
    console.log(`✔ ${name}`);
  } catch (error) {
    console.error(`✖ ${name}`);
    console.error(error.stack);
    process.exitCode = 1;
  }
}

runTest("performs chained addition", () => {
  const calc = new CalculatorEngine();
  calc.inputDigit("1");
  calc.inputDigit("2");
  assert.equal(calc.setOperator("add"), true);
  calc.inputDigit("7");
  assert.equal(calc.evaluate(), true);
  assert.equal(calc.getDisplayState().currentValue, "19");
});

runTest("supports sequential operators without equals", () => {
  const calc = new CalculatorEngine();
  calc.inputDigit("5");
  assert.equal(calc.setOperator("add"), true);
  calc.inputDigit("5");
  assert.equal(calc.setOperator("multiply"), true);
  calc.inputDigit("3");
  assert.equal(calc.evaluate(), true);
  assert.equal(calc.getDisplayState().currentValue, "30");
});

runTest("handles decimal math", () => {
  const calc = new CalculatorEngine();
  calc.inputDigit("3");
  calc.inputDecimal();
  calc.inputDigit("5");
  assert.equal(calc.setOperator("subtract"), true);
  calc.inputDigit("1");
  calc.inputDecimal();
  calc.inputDigit("2");
  assert.equal(calc.evaluate(), true);
  assert.equal(calc.getDisplayState().currentValue, "2.3");
});

runTest("percent and sign inversion", () => {
  const calc = new CalculatorEngine();
  calc.inputDigit("5");
  calc.inputDigit("0");
  calc.applyPercent();
  calc.toggleSign();
  assert.equal(calc.getDisplayState().currentValue, "-0.5");
});

runTest("division by zero is blocked", () => {
  const calc = new CalculatorEngine();
  calc.inputDigit("9");
  assert.equal(calc.setOperator("divide"), true);
  calc.inputDigit("0");
  assert.equal(calc.evaluate(), false);
});
