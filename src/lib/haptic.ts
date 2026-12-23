/** Light tap at the end of an action. Silently does nothing where unsupported. */
export function haptic() {
  if (typeof navigator.vibrate === "function") {
    navigator.vibrate(10);
    return;
  }
  // iOS Safari has no Vibration API, but some versions tick when a native
  // switch control is toggled.
  const label = document.createElement("label");
  label.style.display = "none";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.setAttribute("switch", "");
  label.append(input);
  document.body.append(label);
  label.click();
  label.remove();
}
