export const cn = (...c: (string | number | false | null | undefined)[]) => c.filter((x) => typeof x === "string" && x).join(" ");
export const pad2 = (n: number) => String(n).padStart(2, "0");
