import { r as reactExports } from "./react.mjs";
const W_MAP = { Filled: "F", Outline: "O" };
const DEFAULT_STROKE_WIDTH = 1.5;
function getNumericStrokeWidth(strokeWidth) {
  if (typeof strokeWidth === "number") {
    return Number.isFinite(strokeWidth) ? Math.max(0, strokeWidth) : null;
  }
  if (typeof strokeWidth !== "string" || strokeWidth.trim() === "") {
    return null;
  }
  const numericStrokeWidth = Number(strokeWidth);
  return Number.isFinite(numericStrokeWidth) ? Math.max(0, numericStrokeWidth) : null;
}
function hashIconHtml(html) {
  let hash = 2166136261;
  for (let index = 0; index < html.length; index += 1) {
    hash ^= html.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}
function getStrokeAdjustmentIdPrefix(displayName, html) {
  const safeDisplayName = displayName.replace(/[^a-zA-Z0-9_-]/g, "-");
  return `reicon-${safeDisplayName}-${hashIconHtml(html)}`;
}
function getExpandedPathData(displayName, html) {
  if (!html || html.includes("stroke-width=")) {
    return null;
  }
  return {
    html,
    strokeAdjustmentIdPrefix: getStrokeAdjustmentIdPrefix(displayName, html)
  };
}
function adjustExpandedPaths(adjustmentIdPrefix, html, strokeWidth) {
  const numericStrokeWidth = getNumericStrokeWidth(strokeWidth);
  if (numericStrokeWidth == null || numericStrokeWidth === DEFAULT_STROKE_WIDTH) {
    return html;
  }
  const strokeAdjustment = Math.abs(numericStrokeWidth - DEFAULT_STROKE_WIDTH);
  if (numericStrokeWidth > DEFAULT_STROKE_WIDTH) {
    return `<g stroke="currentColor" stroke-width="${strokeAdjustment}" stroke-linecap="round" stroke-linejoin="round" paint-order="stroke fill">${html}</g>`;
  }
  const safeStrokeWidth = String(numericStrokeWidth).replace(/[^a-zA-Z0-9_-]/g, "-");
  const adjustmentId = `${adjustmentIdPrefix}-${safeStrokeWidth}`;
  const sourceId = `${adjustmentId}-source`;
  const maskId = `${adjustmentId}-mask`;
  const inheritableHtml = html.replace(/\sfill="currentColor"/g, "");
  return `<defs><g id="${sourceId}">${inheritableHtml}</g><mask id="${maskId}" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x="-12" y="-12" width="48" height="48"><use href="#${sourceId}" fill="white"/><use href="#${sourceId}" fill="none" stroke="black" stroke-width="${strokeAdjustment}" stroke-linecap="round" stroke-linejoin="round"/></mask></defs><use href="#${sourceId}" fill="currentColor" mask="url(#${maskId})"/>`;
}
const createIcon = (displayName, iconData) => {
  const expandedPathData = {
    F: getExpandedPathData(displayName, iconData.F),
    O: getExpandedPathData(displayName, iconData.O)
  };
  const Icon = reactExports.forwardRef(
    /**
     * @param {import('./createIcon').IconProps} props
     * @param {import('react').Ref<SVGSVGElement>} ref
     */
    ({
      color,
      secondaryColor,
      size = 24,
      weight = "Outline",
      strokeWidth,
      className,
      style,
      ...rest
    }, ref) => {
      const key = W_MAP[weight] || "O";
      let html = iconData[key] || iconData[Object.keys(iconData)[0]] || "";
      let inheritedStrokeWidth;
      if (strokeWidth != null) {
        const expandedPaths = expandedPathData[key];
        if (expandedPaths) {
          html = adjustExpandedPaths(
            expandedPaths.strokeAdjustmentIdPrefix,
            expandedPaths.html,
            strokeWidth
          );
        } else if (html.includes("stroke-width=")) {
          html = html.replace(/\sstroke-width="[^"]*"/g, "");
          inheritedStrokeWidth = strokeWidth;
        }
      }
      return reactExports.createElement("svg", {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        strokeWidth: inheritedStrokeWidth,
        className: className ? "reicon " + className : "reicon",
        style: color != null ? { color, ...style } : style,
        ...rest,
        dangerouslySetInnerHTML: { __html: html }
      });
    }
  );
  Icon.displayName = displayName;
  return Icon;
};
const ArrowsUp = createIcon("ArrowsUp", {
  O: `<path fill-rule="evenodd" clip-rule="evenodd" d="M11.5119 6.43056C11.7928 6.18981 12.2072 6.18981 12.4881 6.43056L19.4881 12.4306C19.8026 12.7001 19.839 13.1736 19.5695 13.4881C19.2999 13.8026 18.8264 13.839 18.5119 13.5694L12 7.98781L5.48811 13.5694C5.17361 13.839 4.70014 13.8026 4.43057 13.4881C4.161 13.1736 4.19743 12.7001 4.51192 12.4306L11.5119 6.43056ZM4.51192 16.4306L11.5119 10.4306C11.7928 10.1898 12.2072 10.1898 12.4881 10.4306L19.4881 16.4306C19.8026 16.7001 19.839 17.1736 19.5695 17.4881C19.2999 17.8026 18.8264 17.839 18.5119 17.5694L12 11.9878L5.48811 17.5694C5.17361 17.839 4.70014 17.8026 4.43057 17.4881C4.161 17.1736 4.19743 16.7001 4.51192 16.4306Z" fill="currentColor"/>`,
  F: `<path fill-rule="evenodd" clip-rule="evenodd" d="M4.43057 13.4881C4.70014 13.8026 5.17361 13.839 5.48811 13.5694L12 7.98781L18.5119 13.5694C18.8264 13.839 19.2999 13.8026 19.5695 13.4881C19.839 13.1736 19.8026 12.7001 19.4881 12.4306L12.4881 6.43056C12.2072 6.18981 11.7928 6.18981 11.5119 6.43056L4.51192 12.4306C4.19743 12.7001 4.161 13.1736 4.43057 13.4881Z" fill="currentColor"/><path d="M5.00005 17.75C4.68619 17.75 4.40553 17.5546 4.29664 17.2602C4.18774 16.9658 4.27366 16.6348 4.51196 16.4306L11.512 10.4306C11.7928 10.1898 12.2073 10.1898 12.4881 10.4306L19.4881 16.4306C19.7264 16.6348 19.8124 16.9658 19.7035 17.2602C19.5946 17.5546 19.3139 17.75 19 17.75H5.00005Z" fill="currentColor"/>`
});
export {
  ArrowsUp as A
};
