/* ==========================================================================
   NexaCalc – Smart Calculator Logic
   ========================================================================== */

"use strict";

// Operation metadata for UI labels and symbols
const OPERATIONS = {
  add: { label: "Addition (+)", symbol: "+" },
  subtract: { label: "Subtraction (-)", symbol: "−" },
  multiply: { label: "Multiplication (×)", symbol: "×" },
  divide: { label: "Division (÷)", symbol: "÷" }
};

const MAX_NUMBERS = 4;
const MIN_NUMBERS = 2;

// Application state
let selectedOperation = "add";
let lastFormattedResult = null;
let calculationHistory = [];

// DOM elements
const calculatorForm = document.getElementById("calculatorForm");
const addNumberBtn = document.getElementById("addNumberBtn");
const numberCountLabel = document.getElementById("numberCountLabel");
const inputGroups = Array.from(document.querySelectorAll(".input-group[data-index]"));
const removeInputButtons = document.querySelectorAll(".remove-input-btn");

const numberFields = [
  {
    name: "First number",
    group: inputGroups[0],
    input: document.getElementById("firstNumber"),
    error: document.getElementById("firstNumberError")
  },
  {
    name: "Second number",
    group: inputGroups[1],
    input: document.getElementById("secondNumber"),
    error: document.getElementById("secondNumberError")
  },
  {
    name: "Third number",
    group: inputGroups[2],
    input: document.getElementById("thirdNumber"),
    error: document.getElementById("thirdNumberError")
  },
  {
    name: "Fourth number",
    group: inputGroups[3],
    input: document.getElementById("fourthNumber"),
    error: document.getElementById("fourthNumberError")
  }
];

const operationButtons = document.querySelectorAll(".op-btn");
const selectedOpLabel = document.getElementById("selectedOpLabel");
const clearBtn = document.getElementById("clearBtn");

const statusBadge = document.getElementById("statusBadge");
const resultExpression = document.getElementById("resultExpression");
const resultValue = document.getElementById("resultValue");
const resultMessage = document.getElementById("resultMessage");
const copyResultBtn = document.getElementById("copyResultBtn");
const copyBtnText = document.getElementById("copyBtnText");

const historyCount = document.getElementById("historyCount");
const historyEmpty = document.getElementById("historyEmpty");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

// --------------------------------------------------------------------------
// Mathematical Operation Functions (Supports 2, 3, or 4 numbers)
// --------------------------------------------------------------------------

/**
 * Adds two or more numbers.
 * @param {...number} numbers
 * @returns {number}
 */
function add(...numbers) {
  return numbers.reduce((total, num) => total + num, 0);
}

/**
 * Subtracts subsequent numbers from the first number.
 * @param {...number} numbers
 * @returns {number}
 */
function subtract(...numbers) {
  return numbers.slice(1).reduce((total, num) => total - num, numbers[0]);
}

/**
 * Multiplies two or more numbers.
 * @param {...number} numbers
 * @returns {number}
 */
function multiply(...numbers) {
  return numbers.reduce((total, num) => total * num, 1);
}

/**
 * Divides sequentially from left to right.
 * Prevents division by zero.
 * @param {...number} numbers
 * @returns {number}
 */
function divide(...numbers) {
  return numbers.slice(1).reduce((total, divisor) => {
    if (divisor === 0) {
      throw new Error("Error: Cannot divide by zero");
    }
    return total / divisor;
  }, numbers[0]);
}

// --------------------------------------------------------------------------
// Dynamic Input Field Controls (2 to 4 numbers)
// --------------------------------------------------------------------------

/**
 * Returns currently visible/active number field descriptors.
 * @returns {Array}
 */
function getActiveFields() {
  return numberFields.filter((field) => !field.group.hidden);
}

/**
 * Updates the active number count label and Add Number button state.
 */
function syncInputCountUI() {
  const activeCount = getActiveFields().length;
  numberCountLabel.textContent = String(activeCount);
  addNumberBtn.disabled = activeCount >= MAX_NUMBERS;
  addNumberBtn.textContent = activeCount >= MAX_NUMBERS ? "Max 4 Numbers" : "+ Add Number";
}

/**
 * Reveals the next hidden number input (3rd or 4th).
 */
function addNumberField() {
  const nextHidden = numberFields.find((field) => field.group.hidden);
  if (!nextHidden) {
    return;
  }

  nextHidden.group.hidden = false;
  nextHidden.input.disabled = false;
  syncInputCountUI();
  nextHidden.input.focus();
}

/**
 * Removes an optional number input (3rd or 4th) and shifts remaining values up.
 * @param {number} indexOneBased
 */
function removeNumberField(indexOneBased) {
  if (indexOneBased <= MIN_NUMBERS || indexOneBased > MAX_NUMBERS) {
    return;
  }

  // If removing the 3rd field while the 4th is visible, shift 4th value into 3rd
  if (indexOneBased === 3 && !numberFields[3].group.hidden) {
    numberFields[2].input.value = numberFields[3].input.value;
    validateInput(numberFields[2].input, numberFields[2].error, numberFields[2].name, false);
    hideField(numberFields[3]);
  } else {
    hideField(numberFields[indexOneBased - 1]);
  }

  syncInputCountUI();
}

/**
 * Hides, disables, and clears a single optional field.
 * @param {object} field
 */
function hideField(field) {
  field.group.hidden = true;
  field.input.disabled = true;
  field.input.value = "";
  setFieldState(field.input, field.error, null, "");
}

// --------------------------------------------------------------------------
// Validation & Formatting Helpers
// --------------------------------------------------------------------------

/**
 * Validates a single numeric input field without treating 0 as empty.
 * @param {HTMLInputElement} inputEl
 * @param {HTMLElement} errorEl
 * @param {string} fieldName
 * @param {boolean} showEmptyError
 * @returns {{ valid: boolean, value?: number, message?: string }}
 */
function validateInput(inputEl, errorEl, fieldName, showEmptyError) {
  const rawValue = inputEl.value.trim();

  if (rawValue === "") {
    if (showEmptyError) {
      const msg = `${fieldName} is required.`;
      setFieldState(inputEl, errorEl, false, msg);
      return { valid: false, message: msg };
    }
    setFieldState(inputEl, errorEl, null, "");
    return { valid: false, message: `${fieldName} is required.` };
  }

  // Accept positive/negative integers and decimals (including .5 or 5.)
  const numericPattern = /^[+-]?(\d+(\.\d*)?|\.\d+)$/;
  if (!numericPattern.test(rawValue)) {
    const msg = "Please enter a valid number (e.g. 20, -4.5, 0).";
    setFieldState(inputEl, errorEl, false, msg);
    return { valid: false, message: msg };
  }

  const parsedValue = Number(rawValue);
  if (!Number.isFinite(parsedValue)) {
    const msg = "Number is too large. Please enter a smaller value.";
    setFieldState(inputEl, errorEl, false, msg);
    return { valid: false, message: msg };
  }

  setFieldState(inputEl, errorEl, true, "");
  return { valid: true, value: parsedValue };
}

/**
 * Updates visual validation state for an input field.
 * @param {HTMLInputElement} inputEl
 * @param {HTMLElement} errorEl
 * @param {boolean|null} isValid
 * @param {string} message
 */
function setFieldState(inputEl, errorEl, isValid, message) {
  inputEl.classList.remove("input-valid", "input-invalid");
  if (isValid === true) {
    inputEl.classList.add("input-valid");
  } else if (isValid === false) {
    inputEl.classList.add("input-invalid");
  }
  errorEl.textContent = message;
}

/**
 * Formats a finite number cleanly without unnecessary trailing zeros.
 * Returns null if the value is NaN or Infinity.
 * @param {number} num
 * @returns {string|null}
 */
function formatNumber(num) {
  if (!Number.isFinite(num)) {
    return null;
  }

  // Normalize -0 to 0
  const normalized = Object.is(num, -0) || num === 0 ? 0 : num;

  if (normalized === 0) {
    return "0";
  }

  const absVal = Math.abs(normalized);
  if (absVal >= 1e-9 && absVal < 1e12) {
    // Strip floating-point precision noise and trailing zeros
    return String(Number(normalized.toPrecision(12)));
  }

  // Use clean scientific notation for extreme magnitudes
  return normalized.toExponential(6).replace(/\.?0+e/, "e");
}

// --------------------------------------------------------------------------
// UI State Updates
// --------------------------------------------------------------------------

/**
 * Updates the selected operation button and indicator badge.
 * @param {string} operationKey
 */
function selectOperation(operationKey) {
  if (!OPERATIONS[operationKey]) {
    return;
  }

  selectedOperation = operationKey;
  selectedOpLabel.textContent = OPERATIONS[operationKey].label;

  operationButtons.forEach((btn) => {
    const isMatch = btn.dataset.operation === operationKey;
    btn.classList.toggle("active", isMatch);
    btn.setAttribute("aria-pressed", String(isMatch));
  });
}

/**
 * Displays a successful calculation result in the Result card.
 * @param {string} expression
 * @param {string} formattedResult
 */
function showSuccessResult(expression, formattedResult) {
  lastFormattedResult = formattedResult;
  statusBadge.textContent = "Success";
  statusBadge.className = "status-badge status-success";

  resultExpression.textContent = `${expression} =`;
  resultValue.textContent = formattedResult;
  resultValue.classList.remove("is-error");

  resultMessage.textContent = "Calculation completed successfully.";
  resultMessage.classList.remove("is-error");

  copyResultBtn.disabled = false;
  copyBtnText.textContent = "Copy Result";
}

/**
 * Displays a friendly error state in the Result card.
 * @param {string} expression
 * @param {string} errorText
 */
function showErrorResult(expression, errorText) {
  lastFormattedResult = null;
  statusBadge.textContent = "Error";
  statusBadge.className = "status-badge status-error";

  resultExpression.textContent = expression;
  resultValue.textContent = errorText;
  resultValue.classList.add("is-error");

  resultMessage.textContent = "Please check your inputs and try again.";
  resultMessage.classList.add("is-error");

  copyResultBtn.disabled = true;
  copyBtnText.textContent = "Copy Result";
}

/**
 * Resets the Result card back to its initial idle state.
 */
function resetResultDisplay() {
  lastFormattedResult = null;
  statusBadge.textContent = "Ready";
  statusBadge.className = "status-badge status-idle";

  resultExpression.textContent = "Enter numbers and choose an operation";
  resultValue.textContent = "0";
  resultValue.classList.remove("is-error");

  resultMessage.textContent = "Press Enter or click Calculate Result.";
  resultMessage.classList.remove("is-error");

  copyResultBtn.disabled = true;
  copyBtnText.textContent = "Copy Result";
}

// --------------------------------------------------------------------------
// Core Calculator Actions
// --------------------------------------------------------------------------

/**
 * Validates all active inputs, performs the selected operation, updates the Result card,
 * and records the calculation in history.
 */
function calculate() {
  const activeFields = getActiveFields();
  const checks = activeFields.map((field) =>
    validateInput(field.input, field.error, field.name, true)
  );

  const firstInvalid = checks.find((check) => !check.valid);
  if (firstInvalid) {
    showErrorResult("Validation failed", firstInvalid.message);
    return;
  }

  const numbers = checks.map((check) => check.value);
  const opMeta = OPERATIONS[selectedOperation];
  const expression = numbers.map((n) => formatNumber(n)).join(` ${opMeta.symbol} `);

  try {
    let rawResult;
    if (selectedOperation === "add") {
      rawResult = add(...numbers);
    } else if (selectedOperation === "subtract") {
      rawResult = subtract(...numbers);
    } else if (selectedOperation === "multiply") {
      rawResult = multiply(...numbers);
    } else if (selectedOperation === "divide") {
      rawResult = divide(...numbers);
    }

    const formattedResult = formatNumber(rawResult);
    if (formattedResult === null) {
      showErrorResult(expression, "Error: Result is too large to display.");
      return;
    }

    showSuccessResult(expression, formattedResult);

    // Store latest calculation first in history
    calculationHistory.unshift({
      expression: expression,
      result: formattedResult
    });
    displayHistory();
  } catch (error) {
    showErrorResult(expression, error.message);
  }
}

/**
 * Clears all active input fields, validation messages, and resets the result display.
 */
function clearCalculator() {
  getActiveFields().forEach((field) => {
    field.input.value = "";
    setFieldState(field.input, field.error, null, "");
  });
  selectOperation("add");
  resetResultDisplay();
  numberFields[0].input.focus();
}

/**
 * Renders the calculation history list with the newest entry first.
 */
function displayHistory() {
  historyList.innerHTML = "";
  historyCount.textContent = String(calculationHistory.length);

  const hasItems = calculationHistory.length > 0;
  historyEmpty.hidden = hasItems;
  clearHistoryBtn.disabled = !hasItems;

  calculationHistory.forEach((entry) => {
    const item = document.createElement("li");
    item.className = "history-item";

    const exprSpan = document.createElement("span");
    exprSpan.className = "history-expression";
    exprSpan.textContent = `${entry.expression} =`;

    const resultSpan = document.createElement("span");
    resultSpan.className = "history-result";
    resultSpan.textContent = entry.result;

    item.appendChild(exprSpan);
    item.appendChild(resultSpan);
    historyList.appendChild(item);
  });
}

/**
 * Clears all stored calculation history entries.
 */
function clearHistory() {
  calculationHistory = [];
  displayHistory();
}

/**
 * Copies the current formatted result to the user's clipboard.
 */
async function copyResult() {
  if (lastFormattedResult === null) {
    return;
  }

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(lastFormattedResult);
    } else {
      // Fallback for file:// or non-secure contexts
      const tempInput = document.createElement("textarea");
      tempInput.value = lastFormattedResult;
      tempInput.setAttribute("readonly", "");
      tempInput.style.position = "absolute";
      tempInput.style.left = "-9999px";
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand("copy");
      document.body.removeChild(tempInput);
    }

    copyBtnText.textContent = "Copied!";
    setTimeout(() => {
      if (lastFormattedResult !== null) {
        copyBtnText.textContent = "Copy Result";
      }
    }, 1500);
  } catch {
    copyBtnText.textContent = "Copy failed";
    setTimeout(() => {
      copyBtnText.textContent = "Copy Result";
    }, 1500);
  }
}

// --------------------------------------------------------------------------
// Event Listeners
// --------------------------------------------------------------------------

// Form submit handles both Calculate button click and Enter key press
calculatorForm.addEventListener("submit", (event) => {
  event.preventDefault();
  calculate();
});

// Real-time input validation on all number inputs
numberFields.forEach((field) => {
  field.input.addEventListener("input", () => {
    validateInput(field.input, field.error, field.name, false);
  });
});

// Add / remove optional 3rd and 4th number fields
addNumberBtn.addEventListener("click", addNumberField);

removeInputButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    removeNumberField(Number(btn.dataset.remove));
  });
});

// Operation button selection
operationButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    selectOperation(btn.dataset.operation);
  });
});

// Clear calculator, clear history, and copy result
clearBtn.addEventListener("click", clearCalculator);
clearHistoryBtn.addEventListener("click", clearHistory);
copyResultBtn.addEventListener("click", copyResult);

// Initialize UI on load
syncInputCountUI();
displayHistory();
