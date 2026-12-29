export type BlogBlockType =
  | "heading"
  | "paragraph"
  | "image"
  | "video"
  | "list"
  | "quote"
  | "callout"
  | "cta"
  | "divider";

export interface BlogBlock {
  id: string;
  type: BlogBlockType;
  // heading
  level?: 2 | 3;
  // heading, paragraph, quote, callout, cta
  text?: string;
  // quote attribution, callout title, cta heading
  title?: string;
  // image / video / cta link
  url?: string;
  alt?: string;
  caption?: string;
  // list
  style?: "unordered" | "ordered";
  items?: string[];
  // cta
  buttonLabel?: string;
}

export interface SerializedBlocksDoc {
  version: 1;
  blocks: BlogBlock[];
}

export function createBlockId(): string {
  return `blk_${Math.random().toString(36).slice(2, 10)}`;
}

export function createDefaultBlock(type: BlogBlockType): BlogBlock {
  const id = createBlockId();
  switch (type) {
    case "heading":
      return { id, type, level: 2, text: "" };
    case "paragraph":
      return { id, type, text: "" };
    case "image":
      return { id, type, url: "/images/studio-craft.svg", alt: "", caption: "" };
    case "video":
      return { id, type, url: "", caption: "" };
    case "list":
      return { id, type, style: "unordered", items: [""] };
    case "quote":
      return { id, type, text: "", title: "" };
    case "callout":
      return { id, type, title: "Key Takeaway", text: "" };
    case "cta":
      return {
        id,
        type,
        title: "Need help with your next digital project?",
        text: "Talk to Ryzena about branding, design, or web engineering.",
        buttonLabel: "Start a Project",
        url: "/contact",
      };
    case "divider":
      return { id, type };
  }
}

export function serializeBlocks(blocks: BlogBlock[]): string {
  const doc: SerializedBlocksDoc = { version: 1, blocks };
  return JSON.stringify(doc);
}

export function parseBlocksFromContent(content: string | null | undefined): BlogBlock[] {
  const raw = (content || "").trim();
  if (!raw) {
    return [
      { id: createBlockId(), type: "heading", level: 2, text: "Introduction" },
      { id: createBlockId(), type: "paragraph", text: "" },
    ];
  }

  if (raw.startsWith("{")) {
    try {
      const parsed = JSON.parse(raw) as Partial<SerializedBlocksDoc>;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.blocks)) {
        return parsed.blocks.map((b) => ({
          ...b,
          id: b.id || createBlockId(),
        }));
      }
    } catch {
      // Fallback to markdown parsing below
    }
  }

  // Convert legacy markdown into editable blocks seamlessly
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const blocks: BlogBlock[] = [];
  let paraBuf: string[] = [];
  let listBuf: string[] = [];

  const flushPara = () => {
    if (paraBuf.length > 0) {
      blocks.push({ id: createBlockId(), type: "paragraph", text: paraBuf.join(" ").trim() });
      paraBuf = [];
    }
  };
  const flushList = () => {
    if (listBuf.length > 0) {
      blocks.push({ id: createBlockId(), type: "list", style: "unordered", items: [...listBuf] });
      listBuf = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (/^###\s+/.test(line)) {
      flushPara();
      flushList();
      blocks.push({ id: createBlockId(), type: "heading", level: 3, text: line.replace(/^###\s+/, "") });
    } else if (/^#{1,2}\s+/.test(line)) {
      flushPara();
      flushList();
      blocks.push({ id: createBlockId(), type: "heading", level: 2, text: line.replace(/^#{1,2}\s+/, "") });
    } else if (/^[-*]\s+/.test(line)) {
      flushPara();
      listBuf.push(line.replace(/^[-*]\s+/, ""));
    } else if (line === "") {
      flushPara();
      flushList();
    } else {
      flushList();
      paraBuf.push(line);
    }
  }
  flushPara();
  flushList();

  return blocks.length > 0 ? blocks : [createDefaultBlock("paragraph")];
}

export function extractPlainTextFromContent(content: string | null | undefined): string {
  const blocks = parseBlocksFromContent(content);
  return blocks
    .map((b) => {
      const parts: string[] = [];
      if (b.title) parts.push(b.title);
      if (b.text) parts.push(b.text);
      if (b.caption) parts.push(b.caption);
      if (Array.isArray(b.items)) parts.push(b.items.join(" "));
      return parts.join(" ");
    })
    .join(" ")
    .trim();
}

export function getEmbedVideoInfo(
  rawUrl: string | undefined
): { kind: "iframe" | "video" | "invalid"; src: string } {
  const url = (rawUrl || "").trim();
  if (!url) return { kind: "invalid", src: "" };

  // YouTube
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) {
    return {
      kind: "iframe",
      src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}`,
    };
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return {
      kind: "iframe",
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
    };
  }

  // Loom
  const loomMatch = url.match(/loom\.com\/share\/([a-zA-Z0-9]+)/);
  if (loomMatch) {
    return {
      kind: "iframe",
      src: `https://www.loom.com/embed/${loomMatch[1]}`,
    };
  }

  // Direct mp4 / webm
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
    return { kind: "video", src: url };
  }

  return { kind: "invalid", src: "" };
}
