"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

export type CustomSelectOption<T extends string = string> = {
  value: T;
  label: string;
};

type CustomSelectProps<T extends string> = {
  id?: string;
  name?: string;
  value: T;
  options: readonly CustomSelectOption<T>[];
  onChange: (value: T) => void;
  labelledBy?: string;
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
};

export function CustomSelect<T extends string>({
  id,
  name,
  value,
  options,
  onChange,
  labelledBy,
  ariaLabel,
  className,
  disabled = false,
}: CustomSelectProps<T>) {
  const reactId = useId();
  const triggerId = id ?? `${reactId}-trigger`;
  const listboxId = `${reactId}-listbox`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);
  const [open, setOpen] = useState(false);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const selected = options[selectedIndex] ?? options[0];

  function optionId(index: number) {
    return `${reactId}-option-${index}`;
  }

  function close(restoreFocus = false) {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }

  function openList(nextIndex = selectedIndex) {
    if (disabled) return;
    setActiveIndex(nextIndex);
    setOpen(true);
  }

  function selectIndex(index: number) {
    const option = options[index];
    if (!option) return;
    onChange(option.value);
    close(true);
  }

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      const root = rootRef.current;
      if (!root) return;
      if (event.target instanceof Node && !root.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    menuRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
    optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) {
          openList(selectedIndex);
        } else {
          setActiveIndex((index) => Math.min(options.length - 1, index + 1));
        }
        break;
      case "ArrowUp":
        event.preventDefault();
        if (!open) {
          openList(selectedIndex);
        } else {
          setActiveIndex((index) => Math.max(0, index - 1));
        }
        break;
      case "Home":
        if (open) {
          event.preventDefault();
          setActiveIndex(0);
        }
        break;
      case "End":
        if (open) {
          event.preventDefault();
          setActiveIndex(options.length - 1);
        }
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (!open) {
          openList(selectedIndex);
        } else {
          selectIndex(activeIndex);
        }
        break;
      case "Escape":
        if (open) {
          event.preventDefault();
          close(true);
        }
        break;
      case "Tab":
        if (open) close();
        break;
      default:
        break;
    }
  }

  return (
    <div
      ref={rootRef}
      className={`custom-select${className ? ` ${className}` : ""}`}
      data-open={open ? "true" : "false"}
    >
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        className="custom-select-trigger"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-labelledby={labelledBy}
        aria-label={labelledBy ? undefined : ariaLabel}
        aria-activedescendant={open ? optionId(activeIndex) : undefined}
        disabled={disabled}
        onClick={() => {
          if (open) close();
          else openList(selectedIndex);
        }}
        onKeyDown={onTriggerKeyDown}
      >
        <span className="custom-select-value">{selected?.label ?? ""}</span>
        <svg
          className="custom-select-chevron"
          width="12"
          height="12"
          viewBox="0 0 12 12"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M2.15 4.15 6 8.05 9.85 4.15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="square"
          />
        </svg>
      </button>

      {open ? (
        <ul
          ref={menuRef}
          id={listboxId}
          className="custom-select-menu"
          role="listbox"
          tabIndex={-1}
          aria-labelledby={labelledBy ?? triggerId}
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isActive = index === activeIndex;
            return (
              <li
                key={option.value}
                id={optionId(index)}
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                className={`custom-select-option${isActive ? " is-active" : ""}${
                  isSelected ? " is-selected" : ""
                }`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectIndex(index)}
              >
                <span className="custom-select-marker" aria-hidden="true" />
                <span>{option.label}</span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
