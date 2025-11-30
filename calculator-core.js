export class CalculatorEngine {
  constructor() {
    this.clear();
  }

  clear() {
    this.currentValue = "0";
    this.storedValue = null;
    this.operator = null;
    this.justCalculated = false;
    return this.getDisplayState();
  }

  getDisplayState() {
    return {
      currentValue: this.currentValue,
      storedValue: this.storedValue,
      operator: this.operator,
    };
  }

  inputDigit(digit) {
    if (this.justCalculated) {
      this.currentValue = digit;
      this.justCalculated = false;
      return this.getDisplayState();
    }

    if (this.currentValue === "0") {
      this.currentValue = digit;
    } else if (this.currentValue === "-0") {
      this.currentValue = `-${digit}`;
    } else {
      this.currentValue += digit;
    }
    return this.getDisplayState();
  }

  inputDecimal() {
    if (this.justCalculated) {
      this.currentValue = "0.";
      this.justCalculated = false;
      return this.getDisplayState();
    }

    if (!this.currentValue.includes(".")) {
      this.currentValue += ".";
    }
    return this.getDisplayState();
  }

  setOperator(operator) {
    if (this.operator && !this.justCalculated) {
      const result = this.#compute();
      if (result === null) {
        return false;
      }
      this.storedValue = result;
      this.currentValue = "0";
    } else {
      this.storedValue = Number(this.currentValue);
      this.currentValue = "0";
    }

    this.operator = operator;
    this.justCalculated = false;
    return true;
  }

  evaluate() {
    if (!this.operator || this.storedValue === null) {
      return true;
    }

    const result = this.#compute();
    if (result === null) {
      return false;
    }

    this.currentValue = `${result}`;
    this.storedValue = null;
    this.operator = null;
    this.justCalculated = true;
    return true;
  }

  applyPercent() {
    const numericValue = Number(this.currentValue);
    this.currentValue = `${numericValue / 100}`;
    this.justCalculated = false;
    return this.getDisplayState();
  }

  toggleSign() {
    if (this.currentValue.startsWith("-")) {
      this.currentValue = this.currentValue.slice(1);
    } else if (this.currentValue !== "0") {
      this.currentValue = `-${this.currentValue}`;
    }
    return this.getDisplayState();
  }

  backspace() {
    if (this.justCalculated) {
      this.currentValue = "0";
      this.justCalculated = false;
      return this.getDisplayState();
    }

    if (this.currentValue.length <= 1 || (this.currentValue.length === 2 && this.currentValue.startsWith("-"))) {
      this.currentValue = "0";
    } else {
      this.currentValue = this.currentValue.slice(0, -1);
    }
    return this.getDisplayState();
  }

  #compute() {
    const a = Number(this.storedValue);
    const b = Number(this.currentValue);

    switch (this.operator) {
      case "add":
        return a + b;
      case "subtract":
        return a - b;
      case "multiply":
        return a * b;
      case "divide":
        if (b === 0) {
          return null;
        }
        return a / b;
      default:
        return b;
    }
  }
}
