"use client";

import { useEffect, useReducer } from "react";

type Operator = "+" | "−" | "×" | "÷";
type State = {
  display: string;
  storedValue: number | null;
  operator: Operator | null;
  waitingForOperand: boolean;
  expression: string;
  error: boolean;
};

type Action =
  | { type: "digit"; value: string }
  | { type: "decimal" }
  | { type: "operator"; value: Operator }
  | { type: "equals" }
  | { type: "clear" }
  | { type: "backspace" }
  | { type: "percent" }
  | { type: "sign" };

const initialState: State = {
  display: "0",
  storedValue: null,
  operator: null,
  waitingForOperand: false,
  expression: "READY",
  error: false,
};

const calculate = (left: number, right: number, operator: Operator) => {
  if (operator === "+") return left + right;
  if (operator === "−") return left - right;
  if (operator === "×") return left * right;
  return right === 0 ? null : left / right;
};

const formatValue = (value: number) => {
  if (!Number.isFinite(value)) return "ERR";
  return Number(value.toPrecision(12)).toString();
};

function reducer(state: State, action: Action): State {
  if (action.type === "clear") return initialState;
  if (state.error) return action.type === "digit" ? { ...initialState, display: action.value } : initialState;

  if (action.type === "digit") {
    const display = state.waitingForOperand || state.display === "0" ? action.value : `${state.display}${action.value}`;
    return { ...state, display, waitingForOperand: false, expression: state.operator ? `${state.storedValue} ${state.operator}` : "INPUT" };
  }

  if (action.type === "decimal") {
    if (state.waitingForOperand) return { ...state, display: "0.", waitingForOperand: false };
    return state.display.includes(".") ? state : { ...state, display: `${state.display}.` };
  }

  if (action.type === "sign") {
    if (state.display === "0") return state;
    return { ...state, display: state.display.startsWith("-") ? state.display.slice(1) : `-${state.display}` };
  }

  if (action.type === "percent") {
    return { ...state, display: formatValue(Number(state.display) / 100), waitingForOperand: true, expression: "PERCENT" };
  }

  if (action.type === "backspace") {
    if (state.waitingForOperand) return state;
    const display = state.display.length > 1 ? state.display.slice(0, -1) : "0";
    return { ...state, display: display === "-" ? "0" : display };
  }

  if (action.type === "operator") {
    const current = Number(state.display);
    if (state.operator && state.storedValue !== null && !state.waitingForOperand) {
      const result = calculate(state.storedValue, current, state.operator);
      if (result === null) return { ...state, display: "DIV / 0", error: true, expression: "ERROR" };
      return { ...state, storedValue: result, display: formatValue(result), operator: action.value, waitingForOperand: true, expression: `${formatValue(result)} ${action.value}` };
    }
    return { ...state, storedValue: current, operator: action.value, waitingForOperand: true, expression: `${state.display} ${action.value}` };
  }

  if (state.operator && state.storedValue !== null) {
    const result = calculate(state.storedValue, Number(state.display), state.operator);
    if (result === null) return { ...state, display: "DIV / 0", error: true, expression: "ERROR" };
    return { ...state, display: formatValue(result), storedValue: null, operator: null, waitingForOperand: true, expression: `${state.storedValue} ${state.operator} ${state.display} =` };
  }

  return { ...state, expression: "RESULT", waitingForOperand: true };
}

const keys = [
  { label: "AC", action: { type: "clear" } as Action, tone: "utility" },
  { label: "±", action: { type: "sign" } as Action, tone: "utility" },
  { label: "%", action: { type: "percent" } as Action, tone: "utility" },
  { label: "÷", action: { type: "operator", value: "÷" } as Action, tone: "operator" },
  { label: "7", action: { type: "digit", value: "7" } as Action, tone: "number" },
  { label: "8", action: { type: "digit", value: "8" } as Action, tone: "number" },
  { label: "9", action: { type: "digit", value: "9" } as Action, tone: "number" },
  { label: "×", action: { type: "operator", value: "×" } as Action, tone: "operator" },
  { label: "4", action: { type: "digit", value: "4" } as Action, tone: "number" },
  { label: "5", action: { type: "digit", value: "5" } as Action, tone: "number" },
  { label: "6", action: { type: "digit", value: "6" } as Action, tone: "number" },
  { label: "−", action: { type: "operator", value: "−" } as Action, tone: "operator" },
  { label: "1", action: { type: "digit", value: "1" } as Action, tone: "number" },
  { label: "2", action: { type: "digit", value: "2" } as Action, tone: "number" },
  { label: "3", action: { type: "digit", value: "3" } as Action, tone: "number" },
  { label: "+", action: { type: "operator", value: "+" } as Action, tone: "operator" },
  { label: "⌫", action: { type: "backspace" } as Action, tone: "utility" },
  { label: "0", action: { type: "digit", value: "0" } as Action, tone: "number" },
  { label: ".", action: { type: "decimal" } as Action, tone: "number" },
  { label: "=", action: { type: "equals" } as Action, tone: "equals" },
];

export default function Calculator() {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const keyMap: Record<string, Action> = {
        Enter: { type: "equals" },
        "=": { type: "equals" },
        Escape: { type: "clear" },
        Backspace: { type: "backspace" },
        ".": { type: "decimal" },
        "%": { type: "percent" },
        "+": { type: "operator", value: "+" },
        "-": { type: "operator", value: "−" },
        "*": { type: "operator", value: "×" },
        "/": { type: "operator", value: "÷" },
      };
      const action = /^\d$/.test(event.key) ? { type: "digit", value: event.key } as Action : keyMap[event.key];
      if (action) {
        event.preventDefault();
        dispatch(action);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <section className="calculator" aria-label="NOVA calculator">
      <div className="calculator__display">
        <div className="calculator__expression" aria-live="polite">{state.expression}</div>
        <output className={`calculator__value ${state.error ? "calculator__value--error" : ""}`} aria-label={`Current value ${state.display}`}>
          {state.display}
        </output>
      </div>
      <div className="calculator__keys">
        {keys.map((key) => (
          <button
            className={`key key--${key.tone}`}
            key={key.label}
            type="button"
            onClick={() => dispatch(key.action)}
            aria-label={key.label === "⌫" ? "Backspace" : key.label}
          >
            {key.label}
          </button>
        ))}
      </div>
      <p className="calculator__hint">Press any key to calculate <span>↗</span></p>
    </section>
  );
}
