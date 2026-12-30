export function hasLimitedGraphicsBudget() {
  const { deviceMemory, hardwareConcurrency } = navigator;
  return (deviceMemory > 0 && deviceMemory <= 4) || (hardwareConcurrency > 0 && hardwareConcurrency <= 4);
}

// Carry the scheduling remainder so 50/60 Hz displays don't lose every other frame.
export function createFrameBudget(fps) {
  const interval = 1000 / fps;
  let deadline;
  return (now) => {
    if (deadline === undefined || now - deadline > interval * 2) deadline = now;
    if (now + 1 < deadline) return false;
    deadline += interval;
    return true;
  };
}

export function renderPixelRatio(width, height, maximum, pixelBudget) {
  return Math.min(window.devicePixelRatio || 1, maximum, Math.sqrt(pixelBudget / Math.max(1, width * height)));
}
