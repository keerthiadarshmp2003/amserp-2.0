export default function LimitLetter(
  str: string | undefined,
  maxLength: number,
  addEllipsis = true
) {
  if (typeof str !== "string") {
    return "";
  }

  if (str.length <= maxLength) {
    return str;
  }

  return str.slice(0, maxLength) + (addEllipsis ? "..." : "");
}
