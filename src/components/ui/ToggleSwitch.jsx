/* From Uiverse.io by alexruix - https://uiverse.io/alexruix/silent-otter-72 */
/* MIT License, Copyright (c) alexruix (Alex Ruiz) */

import "./ToggleSwitch.css";

export default function ToggleSwitch({
  name,
  checked = false,
  onChange,
  ariaLabel,
  disabled = false,
  className = ""
}) {
  return (
    <label className={`uiverse-toggle-switch ${className}`.trim()}>
      <input
        type="checkbox"
        role="switch"
        name={name}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        aria-label={ariaLabel}
        className="uiverse-toggle-switch__input"
      />
      <span className="uiverse-toggle-switch__slider">
        <svg
          className="uiverse-toggle-switch__icon"
          viewBox="0 0 32 32"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          role="presentation"
        >
          <path fill="none" d="m4 16.5 8 8 16-16" />
        </svg>
      </span>
    </label>
  );
}
