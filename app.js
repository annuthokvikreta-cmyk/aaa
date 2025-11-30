import { CalculatorEngine } from "./calculator-core.js";

const historyEl = document.getElementById("calc-history");
const resultEl = document.getElementById("calc-result");
const keypad = document.querySelector(".keypad");
const engine = new CalculatorEngine();
let errorTimeoutId = null;

const operatorSymbols = {
  add: "+",
  subtract: "−",
  multiply: "×",
  divide: "÷",
};

function formatNumber(value) {
  if (value === "") return "0";
  if (value === "-0") return "-0";

  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) {
    return value;
  }

  if (Math.abs(numericValue) >= 1e9) {
    return numericValue.toPrecision(9).replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
  }

  const [whole, decimal] = value.split(".");
  const formattedWhole = Number(whole).toLocaleString();
  return decimal !== undefined ? `${formattedWhole}.${decimal}` : formattedWhole;
}

function render() {
  const { currentValue, storedValue, operator } = engine.getDisplayState();
  const historyText = operator && storedValue !== null
    ? `${formatNumber(String(storedValue))} ${operatorSymbols[operator]}`
    : "";

  historyEl.textContent = historyText || "\xA0";
  resultEl.textContent = formatNumber(String(currentValue));
}

function showError(message) {
  historyEl.textContent = "";
  resultEl.textContent = message;
  if (errorTimeoutId) {
    clearTimeout(errorTimeoutId);
  }
  errorTimeoutId = setTimeout(() => {
    engine.clear();
    render();
  }, 1500);
}

function guarded(action) {
  const success = action();
  if (!success) {
    showError("Cannot divide by 0");
  } else {
    render();
  }
}

function handleKey(action, value) {
  switch (action) {
    case "digit":
      engine.inputDigit(value);
      render();
      break;
    case "decimal":
      engine.inputDecimal();
      render();
      break;
    case "operator":
      guarded(() => engine.setOperator(value));
      break;
    case "equals":
      guarded(() => engine.evaluate());
      break;
    case "percent":
      engine.applyPercent();
      render();
      break;
    case "invert":
      engine.toggleSign();
      render();
      break;
    case "clear":
      engine.clear();
      render();
      break;
    case "backspace":
      engine.backspace();
      render();
      break;
    default:
      break;
  }
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const value = button.dataset.value;
  const action = button.dataset.action;

  if (value !== undefined) {
    handleKey("digit", value);
  } else if (action === "decimal") {
    handleKey("decimal");
  } else if (action === "equals") {
    handleKey("equals");
  } else if (["add", "subtract", "multiply", "divide"].includes(action)) {
    handleKey("operator", action);
  } else {
    handleKey(action);
  }
});

const keyboardMap = {
  "+": "add",
  "-": "subtract",
  "*": "multiply",
  "x": "multiply",
  "X": "multiply",
  "/": "divide",
  "÷": "divide",
  "Enter": "equals",
  "=": "equals",
  "Escape": "clear",
  "c": "clear",
  "C": "clear",
  "%": "percent",
  "Backspace": "backspace",
};

document.addEventListener("keydown", (event) => {
  if (!isNaN(Number(event.key))) {
    handleKey("digit", event.key);
    return;
  }

  if (event.key === ".") {
    handleKey("decimal");
    return;
  }

  if (event.key in keyboardMap) {
    const opAction = keyboardMap[event.key];
    if (["add", "subtract", "multiply", "divide"].includes(opAction)) {
      handleKey("operator", opAction);
    } else {
      handleKey(opAction);
    }
  }
});

render();
