export type Chunk = {
  id: string;
  docId: string;
  docTitle: string;
  index: number;
  text: string;
  start: number;
  end: number;
};

export type ChunkOptions = {
  /** Target chunk size in characters. */
  size?: number;
  /** Character overlap between neighbouring chunks. */
  overlap?: number;
  maxChunks?: number;
};

const MIN_CHUNK = 80;

/**
 * Character-bounded chunking that prefers sentence boundaries and keeps the
 * source offsets so a UI can show exactly where a passage came from.
 */
export function chunkDocument(
  docId: string,
  docTitle: string,
  rawText: string,
  options: ChunkOptions = {},
): Chunk[] {
  const size = Math.max(200, options.size ?? 520);
  const overlap = Math.min(Math.max(0, options.overlap ?? 80), Math.floor(size / 2));
  const maxChunks = options.maxChunks ?? 80;

  const text = rawText.replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ").trim();
  if (!text) return [];

  const chunks: Chunk[] = [];
  let position = 0;

  while (position < text.length && chunks.length < maxChunks) {
    let end = Math.min(text.length, position + size);

    if (end < text.length) {
      const window = text.slice(position, end);
      const boundary = Math.max(
        window.lastIndexOf("\n\n"),
        window.lastIndexOf(". "),
        window.lastIndexOf("! "),
        window.lastIndexOf("? "),
      );
      if (boundary > size * 0.55) {
        end = position + boundary + 1;
      } else {
        const space = window.lastIndexOf(" ");
        if (space > size * 0.6) end = position + space;
      }
    }

    const chunkText = text.slice(position, end).trim();
    if (chunkText.length >= MIN_CHUNK || chunks.length === 0) {
      chunks.push({
        id: `${docId}#c${chunks.length}`,
        docId,
        docTitle,
        index: chunks.length,
        text: chunkText,
        start: position,
        end,
      });
    }

    if (end >= text.length) break;
    position = Math.max(position + 1, end - overlap);
  }

  return chunks;
}
