/**
 * Citation validation.
 *
 * A generated answer is allowed to reference only passage ids that were
 * actually retrieved. Anything else is treated as a hallucinated citation and
 * removed before display.
 */

const CITATION_PATTERN = /\[([A-Za-z]\d{1,3}(?:\s*,\s*[A-Za-z]\d{1,3})*)\]/g;

export type CitationAudit = {
  cited: string[];
  valid: string[];
  invalid: string[];
  cleanedText: string;
  /** True when every displayed citation maps to a retrieved passage. */
  ok: boolean;
};

export function auditCitations(text: string, allowedIds: readonly string[]): CitationAudit {
  const allowed = new Set(allowedIds);
  const cited: string[] = [];

  for (const match of text.matchAll(CITATION_PATTERN)) {
    for (const id of match[1].split(",").map((part) => part.trim())) {
      if (id && !cited.includes(id)) cited.push(id);
    }
  }

  const valid = cited.filter((id) => allowed.has(id));
  const invalid = cited.filter((id) => !allowed.has(id));

  const cleanedText = text.replace(CITATION_PATTERN, (whole, group: string) => {
    const ids = group.split(",").map((part) => part.trim()).filter((id) => allowed.has(id));
    return ids.length ? `[${ids.join(", ")}]` : "";
  });

  return { cited, valid, invalid, cleanedText: cleanedText.replace(/\s{2,}/g, " ").trim(), ok: invalid.length === 0 };
}
