import { createHash } from "node:crypto";
import { assertServerOnly } from "@/lib/supabase/admin-client";

export const WORK_PROOFS_BUCKET = "work-proofs";
export const MAX_WORK_FILE_BYTES = 4 * 1024 * 1024;
export const MAX_FILES_PER_SESSION = 3;
export const ALLOWED_WORK_EXTENSIONS = [
  "png",
  "jpg",
  "jpeg",
  "webp",
  "pdf",
  "docx",
  "pptx",
  "xlsx",
  "txt",
] as const;

const DANGEROUS_DOUBLE_EXTENSIONS = new Set([
  "exe",
  "dll",
  "bat",
  "cmd",
  "msi",
  "ps1",
  "sh",
  "vbs",
  "js",
  "mjs",
  "cjs",
  "jar",
  "php",
  "py",
  "rb",
  "pl",
  "html",
  "htm",
  "svg",
  "hta",
  "scr",
  "com",
  "pif",
  "docm",
  "xlsm",
  "pptm",
]);

const CONTROL_CHAR_REGEX = /[\u0000-\u001f\u007f]/;
const PDF_ACTIVE_CONSTRUCT_REGEX =
  /\/(JavaScript|JS|Launch|OpenAction|AA|EmbeddedFile|RichMedia|XFA|SubmitForm|ImportData)\b/i;
const POLYGLOT_WEB_REGEX = /(<script\b|<\?php\b|<svg\b|<!doctype\s+html)/i;
const OOXML_ROOT_DIR_BIN_REGEX = /^(?:word|xl|ppt)\/.*\.bin$/i;
const OOXML_FORBIDDEN_EXT_REGEX =
  /\.(exe|dll|js|vbs|bat|ps1|sh|scr|msi|com|html|svg)$/i;
const MAX_ZIP_ENTRIES = 500;
const MAX_ZIP_UNCOMPRESSED_BYTES = 50 * 1024 * 1024;

export type FileInspectionResult =
  | {
      ok: true;
      safeDisplayName: string;
      canonicalExt: string;
      canonicalMime: string;
      sha256: string;
      sizeBytes: number;
    }
  | {
      ok: false;
      error: string;
    };

function hasExecutableSignature(buf: Buffer): boolean {
  if (buf.length >= 2 && buf[0] === 0x4d && buf[1] === 0x5a) {
    return true;
  }
  if (
    buf.length >= 4 &&
    buf[0] === 0x7f &&
    buf[1] === 0x45 &&
    buf[2] === 0x4c &&
    buf[3] === 0x46
  ) {
    return true;
  }
  if (buf.length >= 4) {
    const b0 = buf[0];
    const b1 = buf[1];
    const b2 = buf[2];
    const b3 = buf[3];
    const isMachOBe =
      b0 === 0xfe && b1 === 0xed && b2 === 0xfa && (b3 === 0xce || b3 === 0xcf);
    const isMachOLe =
      (b0 === 0xce || b0 === 0xcf) && b1 === 0xfa && b2 === 0xed && b3 === 0xfe;
    if (isMachOBe || isMachOLe) {
      return true;
    }
  }
  if (buf.length >= 2 && buf[0] === 0x23 && buf[1] === 0x21) {
    return true;
  }
  return false;
}

function sanitizeDisplayFileName(baseName: string, canonicalExt: string): string {
  const stem = baseName.slice(0, baseName.lastIndexOf(".")).trim();
  const cleanedStem = stem
    .replace(/\s+/g, " ")
    .replace(/[^A-Za-z0-9._() -]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[.\- ]+|[.\- ]+$/g, "")
    .slice(0, 140);
  const finalStem = cleanedStem || "work-proof";
  return `${finalStem}.${canonicalExt}`;
}

function parseZipEntries(buf: Buffer): { ok: true; entries: string[] } | { ok: false; error: string } {
  if (
    buf.length < 22 ||
    buf[0] !== 0x50 ||
    buf[1] !== 0x4b ||
    buf[2] !== 0x03 ||
    buf[3] !== 0x04
  ) {
    return { ok: false, error: "File does not match a valid Office ZIP archive." };
  }

  const minEocdOffset = Math.max(0, buf.length - 65557);
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= minEocdOffset; i -= 1) {
    if (
      buf[i] === 0x50 &&
      buf[i + 1] === 0x4b &&
      buf[i + 2] === 0x05 &&
      buf[i + 3] === 0x06
    ) {
      const commentLen = buf.readUInt16LE(i + 20);
      if (i + 22 + commentLen === buf.length) {
        eocdOffset = i;
        break;
      }
    }
  }

  if (eocdOffset < 0) {
    return { ok: false, error: "Corrupt or truncated Office archive." };
  }

  const totalEntries = buf.readUInt16LE(eocdOffset + 10);
  const cdSize = buf.readUInt32LE(eocdOffset + 12);
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);

  if (
    totalEntries === 0 ||
    totalEntries > MAX_ZIP_ENTRIES ||
    cdOffset >= buf.length ||
    cdOffset + cdSize > eocdOffset
  ) {
    return {
      ok: false,
      error: "Archive structure is invalid or exceeds safety limits.",
    };
  }

  const entries: string[] = [];
  let cursor = cdOffset;
  const cdEnd = cdOffset + cdSize;

  for (let idx = 0; idx < totalEntries; idx += 1) {
    if (cursor + 46 > cdEnd) {
      return { ok: false, error: "Corrupt Office archive directory." };
    }
    const sig = buf.readUInt32LE(cursor);
    if (sig !== 0x02014b50) {
      return { ok: false, error: "Invalid Office archive entry header." };
    }

    const uncompressedSize = buf.readUInt32LE(cursor + 24);
    if (uncompressedSize > MAX_ZIP_UNCOMPRESSED_BYTES) {
      return { ok: false, error: "Archive entry exceeds safe size limits." };
    }

    const fileNameLen = buf.readUInt16LE(cursor + 28);
    const extraLen = buf.readUInt16LE(cursor + 30);
    const commentLen = buf.readUInt16LE(cursor + 32);
    const nextCursor = cursor + 46 + fileNameLen + extraLen + commentLen;

    if (nextCursor > cdEnd) {
      return { ok: false, error: "Truncated Office archive entry." };
    }

    const rawName = buf
      .subarray(cursor + 46, cursor + 46 + fileNameLen)
      .toString("utf8");
    const normalizedName = rawName.replace(/\\/g, "/");

    if (
      normalizedName.includes("..") ||
      normalizedName.startsWith("/") ||
      normalizedName.includes("\0")
    ) {
      return { ok: false, error: "Archive contains unsafe path traversal." };
    }

    entries.push(normalizedName);
    cursor = nextCursor;
  }

  return { ok: true, entries };
}

function inspectOoxmlArchive(
  buf: Buffer,
  ext: "docx" | "pptx" | "xlsx"
): { ok: true; canonicalMime: string } | { ok: false; error: string } {
  const parsed = parseZipEntries(buf);
  if (!parsed.ok) {
    return parsed;
  }

  const lowerEntries = parsed.entries.map((entry) => entry.toLowerCase());
  if (!lowerEntries.includes("[content_types].xml")) {
    return {
      ok: false,
      error: "File is missing required Office [Content_Types].xml manifest.",
    };
  }

  const requiredRoot =
    ext === "docx" ? "word/" : ext === "pptx" ? "ppt/" : "xl/";
  if (!lowerEntries.some((entry) => entry.startsWith(requiredRoot))) {
    return {
      ok: false,
      error: `Archive content does not match a valid .${ext} document.`,
    };
  }

  for (const entry of parsed.entries) {
    const lower = entry.toLowerCase();
    if (
      lower.includes("vbaproject.bin") ||
      OOXML_ROOT_DIR_BIN_REGEX.test(lower) ||
      lower.includes("activex") ||
      OOXML_FORBIDDEN_EXT_REGEX.test(lower)
    ) {
      return {
        ok: false,
        error: "Office file contains macros, ActiveX, or embedded binaries and was blocked.",
      };
    }
  }

  const mime =
    ext === "docx"
      ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      : ext === "pptx"
        ? "application/vnd.openxmlformats-officedocument.presentationml.presentation"
        : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

  return { ok: true, canonicalMime: mime };
}

export function inspectAndValidateUpload(
  rawFileName: string,
  buffer: Buffer
): FileInspectionResult {
  assertServerOnly();

  if (buffer.length === 0) {
    return { ok: false, error: "Uploaded file is empty." };
  }

  if (buffer.length > MAX_WORK_FILE_BYTES) {
    return { ok: false, error: "File exceeds the 4 MB limit." };
  }

  const strippedName = (rawFileName.split(/[\\/]/).pop() ?? "").trim();
  if (
    !strippedName ||
    strippedName.length > 180 ||
    CONTROL_CHAR_REGEX.test(strippedName)
  ) {
    return { ok: false, error: "Invalid file name." };
  }

  const segments = strippedName.split(".");
  if (segments.length < 2 || !segments[0].trim()) {
    return { ok: false, error: "File must have a valid extension." };
  }

  const rawExt = segments[segments.length - 1].toLowerCase();
  if (
    !(ALLOWED_WORK_EXTENSIONS as readonly string[]).includes(rawExt)
  ) {
    return {
      ok: false,
      error:
        "Unsupported file type. Allowed: PNG, JPG, WEBP, PDF, DOCX, PPTX, XLSX, TXT.",
    };
  }

  for (const earlier of segments.slice(0, -1)) {
    if (DANGEROUS_DOUBLE_EXTENSIONS.has(earlier.trim().toLowerCase())) {
      return {
        ok: false,
        error: "Suspicious double file extension was blocked for safety.",
      };
    }
  }

  if (hasExecutableSignature(buffer)) {
    return {
      ok: false,
      error: "Executable or script binaries are not allowed.",
    };
  }

  let canonicalExt = rawExt;
  let canonicalMime = "";

  if (rawExt === "png") {
    const isPng =
      buffer.length >= 24 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a &&
      buffer.subarray(12, 16).toString("latin1") === "IHDR";
    if (!isPng) {
      return { ok: false, error: "File content is not a valid PNG image." };
    }
    canonicalMime = "image/png";
  } else if (rawExt === "jpg" || rawExt === "jpeg") {
    const isJpg =
      buffer.length >= 4 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff;
    if (!isJpg) {
      return { ok: false, error: "File content is not a valid JPEG image." };
    }
    const tailText = buffer
      .subarray(Math.max(0, buffer.length - 2048))
      .toString("latin1");
    if (POLYGLOT_WEB_REGEX.test(tailText)) {
      return {
        ok: false,
        error: "Image contains suspicious trailing script payload and was blocked.",
      };
    }
    canonicalExt = "jpg";
    canonicalMime = "image/jpeg";
  } else if (rawExt === "webp") {
    const isWebp =
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("latin1") === "RIFF" &&
      buffer.subarray(8, 12).toString("latin1") === "WEBP";
    if (!isWebp) {
      return { ok: false, error: "File content is not a valid WEBP image." };
    }
    canonicalMime = "image/webp";
  } else if (rawExt === "pdf") {
    const header = buffer.subarray(0, 8).toString("latin1");
    if (!header.includes("%PDF-")) {
      return { ok: false, error: "File content is not a valid PDF document." };
    }
    const pdfLatin = buffer.toString("latin1");
    if (PDF_ACTIVE_CONSTRUCT_REGEX.test(pdfLatin)) {
      return {
        ok: false,
        error:
          "PDF contains active scripts, actions, or embedded files and was blocked for safety.",
      };
    }
    canonicalMime = "application/pdf";
  } else if (rawExt === "docx" || rawExt === "pptx" || rawExt === "xlsx") {
    const officeCheck = inspectOoxmlArchive(buffer, rawExt);
    if (!officeCheck.ok) {
      return officeCheck;
    }
    canonicalMime = officeCheck.canonicalMime;
  } else if (rawExt === "txt") {
    if (buffer.includes(0)) {
      return { ok: false, error: "Text file contains binary null bytes." };
    }
    let decoded = "";
    try {
      decoded = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
    } catch {
      return { ok: false, error: "Text file must be valid UTF-8." };
    }
    if (POLYGLOT_WEB_REGEX.test(decoded)) {
      return {
        ok: false,
        error: "Text file contains HTML/script markup and was blocked.",
      };
    }
    canonicalMime = "text/plain; charset=utf-8";
  }

  const sha256 = createHash("sha256").update(buffer).digest("hex");
  const safeDisplayName = sanitizeDisplayFileName(strippedName, canonicalExt);

  return {
    ok: true,
    safeDisplayName,
    canonicalExt,
    canonicalMime,
    sha256,
    sizeBytes: buffer.length,
  };
}
