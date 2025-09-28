export type ViewKind = "wide" | "medium" | "closeup" | "side" | "overhead";

export interface ProcessResult {
  kind: ViewKind;
  fileName: string;
  url: string;
}
