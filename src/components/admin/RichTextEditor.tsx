"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Smile,
  Link2,
  List,
  ListOrdered,
  Heading2,
  Heading3,
  Quote,
  ImagePlus,
  RemoveFormatting,
  Loader2,
} from "lucide-react";
import { isRichHtml, sanitizeRichHtml } from "@/lib/sanitizeHtml";
import { compressImageFile } from "@/lib/compressImage";

const QUICK_EMOJIS = [
  "✅",
  "⚡",
  "🔧",
  "💻",
  "🔥",
  "⭐",
  "📌",
  "👉",
  "💡",
  "⚠️",
  "📞",
  "🎯",
  "👍",
  "🛡️",
  "🚀",
  "🎉",
];

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
  allowImages?: boolean;
}

function toInitialHtml(val: string): string {
  if (!val) return "";
  if (isRichHtml(val)) return sanitizeRichHtml(val);
  // Convert plain text paragraphs into clean HTML <p> blocks
  return val
    .split(/\n{2,}/)
    .map((para) => `<p>${para.replace(/\n/g, "<br />")}</p>`)
    .join("");
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Nhập nội dung chi tiết (hỗ trợ in đậm, nghiêng, link, danh sách, dán trực tiếp từ Word/Web)...",
  minHeight = "200px",
  allowImages = true,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const lastEmittedRef = useRef<string>(value);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showLinkBox, setShowLinkBox] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  const [uploadingImg, setUploadingImg] = useState(false);
  const savedRangeRef = useRef<Range | null>(null);

  // Hydrate contentEditable whenever external value changes (e.g. switching post or moving sections)
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastEmittedRef.current) {
      el.innerHTML = toInitialHtml(value);
      lastEmittedRef.current = value;
    } else if (!el.innerHTML && value) {
      el.innerHTML = toInitialHtml(value);
    }
  }, [value]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const raw = el.innerHTML;
    const isEmpty = el.textContent?.trim() === "" && !raw.includes("<img");
    const next = isEmpty ? "" : sanitizeRichHtml(raw);
    lastEmittedRef.current = next;
    onChange(next);
  };

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const exec = (command: string, commandVal?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, commandVal);
    emitChange();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const htmlData = e.clipboardData.getData("text/html");
    if (htmlData) {
      e.preventDefault();
      const cleaned = sanitizeRichHtml(htmlData);
      document.execCommand("insertHTML", false, cleaned);
      emitChange();
    }
  };

  const insertEmoji = (emoji: string) => {
    restoreSelection();
    document.execCommand("insertText", false, emoji);
    emitChange();
    setShowEmoji(false);
  };

  const applyLink = (e: React.FormEvent) => {
    e.preventDefault();
    const url = linkUrl.trim();
    if (!url || url === "https://") {
      setShowLinkBox(false);
      return;
    }
    restoreSelection();
    const sel = window.getSelection();
    if (sel && sel.isCollapsed) {
      document.execCommand(
        "insertHTML",
        false,
        `<a href="${url.replace(/"/g, "&quot;")}" target="_blank" rel="noopener noreferrer">${url}</a>`
      );
    } else {
      document.execCommand("createLink", false, url);
    }
    emitChange();
    setLinkUrl("https://");
    setShowLinkBox(false);
  };

  const handleUploadInlineImage = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const optimized = await compressImageFile(file);
      const form = new FormData();
      form.append("file", optimized);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        restoreSelection();
        document.execCommand(
          "insertHTML",
          false,
          `<p><img src="${data.url}" alt="${file.name.replace(/"/g, "")}" /></p>`
        );
        emitChange();
      }
    } finally {
      setUploadingImg(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const btnClass =
    "flex h-8 w-8 items-center justify-center rounded text-foreground/80 transition-colors hover:bg-stage hover:text-foreground";

  return (
    <div className="border border-card-border bg-card focus-within:border-foreground">
      {/* Toolbar matching clean modern rich text style */}
      <div className="relative flex flex-wrap items-center gap-0.5 border-b border-card-border bg-background/60 px-2 py-1.5">
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("bold")}
          className={btnClass}
          title="In đậm (Ctrl+B)"
        >
          <Bold className="h-4 w-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("italic")}
          className={btnClass}
          title="In nghiêng (Ctrl+I)"
        >
          <Italic className="h-4 w-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("underline")}
          className={btnClass}
          title="Gạch chân (Ctrl+U)"
        >
          <Underline className="h-4 w-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("strikeThrough")}
          className={btnClass}
          title="Gạch ngang"
        >
          <Strikethrough className="h-4 w-4" />
        </button>

        <span className="mx-1 h-5 w-px bg-card-border" />

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("formatBlock", "H2")}
          className={btnClass}
          title="Tiêu đề lớn"
        >
          <Heading2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("formatBlock", "H3")}
          className={btnClass}
          title="Tiêu đề nhỏ"
        >
          <Heading3 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("formatBlock", "BLOCKQUOTE")}
          className={btnClass}
          title="Trích dẫn nổi bật"
        >
          <Quote className="h-4 w-4" />
        </button>

        <span className="mx-1 h-5 w-px bg-card-border" />

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            saveSelection();
          }}
          onClick={() => {
            setShowEmoji((v) => !v);
            setShowLinkBox(false);
          }}
          className={btnClass}
          title="Chèn biểu tượng Emoji"
        >
          <Smile className="h-4 w-4" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => {
            e.preventDefault();
            saveSelection();
          }}
          onClick={() => {
            setShowLinkBox((v) => !v);
            setShowEmoji(false);
          }}
          className={btnClass}
          title="Chèn đường dẫn"
        >
          <Link2 className="h-4 w-4" />
        </button>

        <span className="mx-1 h-5 w-px bg-card-border" />

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("insertUnorderedList")}
          className={btnClass}
          title="Danh sách dấu chấm"
        >
          <List className="h-4 w-4" />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("insertOrderedList")}
          className={btnClass}
          title="Danh sách đánh số"
        >
          <ListOrdered className="h-4 w-4" />
        </button>

        {allowImages && (
          <>
            <span className="mx-1 h-5 w-px bg-card-border" />
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={handleUploadInlineImage}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingImg}
              onMouseDown={(e) => {
                e.preventDefault();
                saveSelection();
              }}
              onClick={() => fileRef.current?.click()}
              className={btnClass}
              title="Chèn ảnh minh họa từ máy"
            >
              {uploadingImg ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImagePlus className="h-4 w-4" />
              )}
            </button>
          </>
        )}

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("removeFormat")}
          className={`${btnClass} ml-auto`}
          title="Xóa định dạng vùng chọn"
        >
          <RemoveFormatting className="h-4 w-4" />
        </button>

        {/* Emoji Picker Popover */}
        {showEmoji && (
          <div className="absolute top-full left-2 z-20 mt-1 grid grid-cols-8 gap-1 border border-card-border bg-card p-2 shadow-lg">
            {QUICK_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => insertEmoji(em)}
                className="flex h-8 w-8 items-center justify-center text-base hover:bg-stage"
              >
                {em}
              </button>
            ))}
          </div>
        )}

        {/* Inline Link Popover */}
        {showLinkBox && (
          <div className="absolute top-full left-2 right-2 z-20 mt-1 flex items-center gap-2 border border-card-border bg-card p-2 shadow-lg sm:right-auto sm:w-96">
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://suamaytinhfixed.com/..."
              onKeyDown={(e) => {
                if (e.key === "Enter") applyLink(e);
              }}
              className="h-8 flex-1 border border-card-border bg-background px-2.5 font-mono text-xs focus:border-foreground focus:outline-none"
            />
            <button
              type="button"
              onClick={applyLink}
              className="h-8 bg-primary-solid px-3 font-mono text-[11px] font-semibold uppercase text-primary-solid-text"
            >
              Chèn
            </button>
            <button
              type="button"
              onClick={() => setShowLinkBox(false)}
              className="h-8 border border-card-border px-2 font-mono text-[11px] text-muted"
            >
              Hủy
            </button>
          </div>
        )}
      </div>

      {/* Editable WYSIWYG Canvas */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={emitChange}
        onBlur={emitChange}
        onPaste={handlePaste}
        data-placeholder={placeholder}
        style={{ minHeight }}
        className="rich-editor-canvas rich-content max-h-[540px] overflow-y-auto px-4 py-3.5 text-[15px] leading-[1.75] text-foreground focus:outline-none"
      />
    </div>
  );
}
