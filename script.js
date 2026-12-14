const display = document.getElementById("display");
const historyLine = document.getElementById("history");
const tape = document.getElementById("tape");

// The sum is stored as a list, e.g. ["12", "+", "3"]
let parts = ["0"];
let finished = false; // true right after pressing =

const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };
const isOperator = (item) => item in symbols;

function show() {
  display.textContent = parts.map((p) => symbols[p] || p).join(" ");
}

// Do × and ÷ first, then + and −
function calculate(list) {
  const stack = [Number(list[0])];
  for (let i = 1; i < list.length; i += 2) {
    const op = list[i];
    const num = Number(list[i + 1]);
    if (op === "*") stack.push(stack.pop() * num);
    else if (op === "/") stack.push(stack.pop() / num);
    else stack.push(op === "-" ? -num : num);
  }
  return stack.reduce((total, n) => total + n, 0);
}

function press(key) {
  const last = parts[parts.length - 1];

  // Start fresh after an error, or when typing a number after =
  if (display.textContent === "Cannot divide by 0" || (finished && /[\d.]/.test(key))) {
    parts = ["0"];
    historyLine.textContent = "";
    finished = false;
    return press(key);
  }
  finished = false;

  if (key === "C") {
    parts = ["0"];
    historyLine.textContent = "";
  } else if (/^\d$/.test(key)) {
    if (isOperator(last)) parts.push(key);
    else parts[parts.length - 1] = last === "0" ? key : last + key;
  } else if (key === ".") {
    if (isOperator(last)) parts.push("0.");
    else if (!last.includes(".")) parts[parts.length - 1] += ".";
  } else if (isOperator(key)) {
    if (isOperator(last)) parts[parts.length - 1] = key;
    else parts.push(key);
  } else if (key === "%") {
    if (!isOperator(last)) parts[parts.length - 1] = String(Number(last) / 100);
  } else if (key === "Backspace") {
    const shorter = last.slice(0, -1);
    if (shorter && shorter !== "-") parts[parts.length - 1] = shorter;
    else if (parts.length > 1) parts.pop();
    else parts = ["0"];
  } else if (key === "=") {
    if (isOperator(last)) parts.pop();
    const result = calculate(parts);
    historyLine.textContent = display.textContent + " =";
    if (!Number.isFinite(result)) {
      parts = ["0"];
      display.textContent = "Cannot divide by 0";
      return;
    }
    // Rounding hides errors like 0.1 + 0.2 = 0.30000000000000004
    parts = [String(Number(result.toPrecision(12)))];
    finished = true;

    // Print the sum on the receipt
    if (historyLine.textContent.match(/ [+−×÷] /)) {
      const line = document.createElement("li");
      line.textContent = historyLine.textContent + " " + parts[0];
      tape.append(line);
      tape.scrollTop = tape.scrollHeight;
    }
  }
  show();
}

document.querySelector(".keys").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) press(button.dataset.key);
});

// Keyboard support
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  let key = event.key;
  if (key === "Enter") key = "=";
  if (key === "Escape") key = "C";
  if (/^[\d.+\-*\/%=C]$/.test(key) || key === "Backspace") {
    event.preventDefault();
    press(key);
  }
});
