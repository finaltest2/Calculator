"use client";

import { useState } from "react";

type Operator = "+" | "−" | "×" | "÷";

const buttons = [
  { label: "AC", action: "clear", className: "utility" },
  { label: "±", action: "sign", className: "utility" },
  { label: "%", action: "percent", className: "utility" },
  { label: "÷", action: "operator", className: "operator" },
  { label: "7", action: "digit", className: "number" },
  { label: "8", action: "digit", className: "number" },
  { label: "9", action: "digit", className: "number" },
  { label: "×", action: "operator", className: "operator" },
  { label: "4", action: "digit", className: "number" },
  { label: "5", action: "digit", className: "number" },
  { label: "6", action: "digit", className: "number" },
  { label: "−", action: "operator", className: "operator" },
  { label: "1", action: "digit", className: "number" },
  { label: "2", action: "digit", className: "number" },
  { label: "3", action: "digit", className: "number" },
  { label: "+", action: "operator", className: "operator" },
  { label: "0", action: "digit", className: "number wide" },
  { label: ".", action: "digit", className: "number" },
  { label: "=", action: "equals", className: "equals" },
];

function calculate(first: number, second: number, operator: Operator) {
  if (operator === "+") return first + second;
  if (operator === "−") return first - second;
  if (operator === "×") return first * second;
  return second === 0 ? null : first / second;
}

export default function Home() {
  const [display, setDisplay] = useState("0");
  const [storedValue, setStoredValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [isLight, setIsLight] = useState(false);

  function handleDigit(value: string) {
    if (waitingForOperand) {
      setDisplay(value === "." ? "0." : value);
      setWaitingForOperand(false);
      return;
    }
    if (value === "." && display.includes(".")) return;
    setDisplay(display === "0" && value !== "." ? value : display + value);
  }

  function handleOperator(nextOperator: Operator) {
    const current = Number(display);
    if (storedValue !== null && operator && !waitingForOperand) {
      const result = calculate(storedValue, current, operator);
      if (result === null) {
        setDisplay("Error");
        setStoredValue(null);
        setOperator(null);
        setWaitingForOperand(true);
        return;
      }
      setStoredValue(result);
      setDisplay(String(result));
    } else {
      setStoredValue(current);
    }
    setOperator(nextOperator);
    setWaitingForOperand(true);
  }

  function handleEquals() {
    if (storedValue === null || !operator) return;
    const result = calculate(storedValue, Number(display), operator);
    setDisplay(result === null ? "Error" : String(result));
    setStoredValue(null);
    setOperator(null);
    setWaitingForOperand(true);
  }

  function handleAction(action: string, value: string) {
    if (action === "digit") handleDigit(value);
    if (action === "operator") handleOperator(value as Operator);
    if (action === "equals") handleEquals();
    if (action === "clear") {
      setDisplay("0");
      setStoredValue(null);
      setOperator(null);
      setWaitingForOperand(false);
    }
    if (action === "sign" && display !== "0") setDisplay(String(Number(display) * -1));
    if (action === "percent") setDisplay(String(Number(display) / 100));
  }

  return (
    <main className={`calculator-shell ${isLight ? "light-theme" : "dark-theme"}`}>
      <section className="calculator" aria-label="Calculator">
        <header className="calculator-header">
          <div>
            <p className="eyebrow">Everyday math</p>
            <h1>Calculator</h1>
          </div>
          <button
            className="theme-toggle"
            type="button"
            aria-label={`Switch to ${isLight ? "dark" : "light"} theme`}
            aria-pressed={isLight}
            onClick={() => setIsLight(!isLight)}
          >
            <span className="theme-icon" aria-hidden="true">{isLight ? "☼" : "☾"}</span>
            <span>{isLight ? "Light" : "Dark"}</span>
          </button>
        </header>

        <div className="display" aria-live="polite" aria-label={`Display value ${display}`}>
          <span>{display}</span>
        </div>

        <div className="keypad">
          {buttons.map((button) => (
            <button
              className={`key ${button.className}`}
              key={button.label}
              type="button"
              onClick={() => handleAction(button.action, button.label)}
            >
              {button.label}
            </button>
          ))}
        </div>
        <p className="hint">Built for quick, simple calculations</p>
      </section>
    </main>
  );
}
