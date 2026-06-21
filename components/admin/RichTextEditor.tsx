'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Bold, Italic, Underline, Strikethrough, List, ListOrdered, Quote, Code as Code2, AlignLeft, AlignCenter, AlignRight, Link2, Image as ImageIcon, Minus, Undo2, Redo2, Heading1, Heading2, Heading3, Loader as Loader2, Pilcrow } from 'lucide-react';

interface Props {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
}

function ToolbarBtn({
  title, active, onMouseDown, children, disabled,
}: {
  title: string;
  active?: boolean;
  onMouseDown: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onMouseDown={(e) => {
        e.preventDefault();
        onMouseDown();
      }}
      className={`p-1.5 rounded-md transition-colors hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed ${
        active ? 'bg-[#006A4E]/12 text-[#006A4E]' : 'text-gray-600 dark:text-gray-400'
      }`}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <div className="w-px h-5 bg-gray-200 dark:bg-gray-700 mx-0.5 shrink-0" />;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Write your content here...',
  minHeight = 360,
}: Props) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isFocused = useRef(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [fmt, setFmt] = useState<Record<string, boolean>>({});
  const [block, setBlock] = useState('');

  useEffect(() => {
    if (editorRef.current && !isFocused.current) {
      if (editorRef.current.innerHTML !== (value || '')) {
        editorRef.current.innerHTML = value || '';
      }
    }
  }, [value]);

  const refreshFmt = useCallback(() => {
    try {
      setFmt({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        strikeThrough: document.queryCommandState('strikeThrough'),
        insertOrderedList: document.queryCommandState('insertOrderedList'),
        insertUnorderedList: document.queryCommandState('insertUnorderedList'),
        justifyLeft: document.queryCommandState('justifyLeft'),
        justifyCenter: document.queryCommandState('justifyCenter'),
        justifyRight: document.queryCommandState('justifyRight'),
      });
      setBlock(document.queryCommandValue('formatBlock').toLowerCase());
    } catch {}
  }, []);

  const exec = useCallback(
    (cmd: string, val?: string) => {
      editorRef.current?.focus();
      document.execCommand(cmd, false, val);
      if (editorRef.current) onChange(editorRef.current.innerHTML);
      setTimeout(refreshFmt, 0);
    },
    [onChange, refreshFmt],
  );

  const applyFontSize = useCallback(
    (size: string) => {
      editorRef.current?.focus();
      document.execCommand('fontSize', false, '7');
      if (editorRef.current) {
        editorRef.current.querySelectorAll('font[size="7"]').forEach((el) => {
          const span = document.createElement('span');
          span.style.fontSize = size;
          span.innerHTML = el.innerHTML;
          el.replaceWith(span);
        });
        onChange(editorRef.current.innerHTML);
      }
    },
    [onChange],
  );

  const insertLink = useCallback(() => {
    const sel = window.getSelection();
    const selectedText = sel?.toString() || '';
    const url = prompt('Enter URL (include https://):', 'https://');
    if (!url) return;
    editorRef.current?.focus();
    if (selectedText) {
      document.execCommand('createLink', false, url);
    } else {
      const text = prompt('Link text:', url) || url;
      document.execCommand(
        'insertHTML',
        false,
        `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`,
      );
    }
    if (editorRef.current) onChange(editorRef.current.innerHTML);
  }, [onChange]);

  const uploadImage = useCallback(
    async (file: File) => {
      setUploading(true);
      try {
        const ext = file.name.split('.').pop() || 'jpg';
        const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error } = await supabase.storage
          .from('blog-images')
          .upload(path, file, { upsert: false });
        if (error) throw error;
        const { data } = supabase.storage.from('blog-images').getPublicUrl(path);
        editorRef.current?.focus();
        document.execCommand(
          'insertHTML',
          false,
          `<img src="${data.publicUrl}" alt="${file.name.replace(/['"]/g, '')}" class="blog-img" />`,
        );
        if (editorRef.current) onChange(editorRef.current.innerHTML);
      } catch {
        alert('Image upload failed. Please try again.');
      } finally {
        setUploading(false);
      }
    },
    [onChange],
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      e.preventDefault();
      const html = e.clipboardData.getData('text/html');
      const text = e.clipboardData.getData('text/plain');
      if (html) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, 'text/html');
        doc.querySelectorAll('script,style,meta,link,head').forEach((el) => el.remove());
        document.execCommand('insertHTML', false, doc.body.innerHTML);
      } else {
        document.execCommand('insertText', false, text);
      }
      if (editorRef.current) onChange(editorRef.current.innerHTML);
    },
    [onChange],
  );

  const sz = 15;

  return (
    <>
      <style>{`
        .rte-editor { outline: none; }
        .rte-editor:empty::before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
        .rte-editor h1 { font-size: 1.875rem; font-weight: 800; margin: 1rem 0 0.5rem; line-height: 1.2; }
        .rte-editor h2 { font-size: 1.5rem; font-weight: 700; margin: 0.875rem 0 0.5rem; line-height: 1.3; }
        .rte-editor h3 { font-size: 1.25rem; font-weight: 600; margin: 0.75rem 0 0.375rem; line-height: 1.4; }
        .rte-editor p { margin: 0.5rem 0; line-height: 1.7; }
        .rte-editor ul { list-style: disc; padding-left: 1.5rem; margin: 0.5rem 0; }
        .rte-editor ol { list-style: decimal; padding-left: 1.5rem; margin: 0.5rem 0; }
        .rte-editor li { margin: 0.25rem 0; line-height: 1.6; }
        .rte-editor blockquote { border-left: 4px solid #006A4E; padding: 0.5rem 1rem; margin: 0.75rem 0; background: #f0fdf4; border-radius: 0 8px 8px 0; color: #374151; font-style: italic; }
        .rte-editor pre { background: #1e293b; color: #e2e8f0; padding: 1rem; border-radius: 8px; font-family: monospace; font-size: 0.875rem; margin: 0.75rem 0; overflow-x: auto; white-space: pre-wrap; }
        .rte-editor a { color: #006A4E; text-decoration: underline; }
        .rte-editor hr { border: none; border-top: 2px solid #e5e7eb; margin: 1.5rem 0; }
        .rte-editor img, .rte-editor .blog-img { max-width: 100%; border-radius: 8px; margin: 0.75rem 0; display: block; }
        .rte-editor strong, .rte-editor b { font-weight: 700; }
        .rte-editor em, .rte-editor i { font-style: italic; }
      `}</style>

      <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-[#006A4E] focus-within:border-[#006A4E] transition-all">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 bg-gray-50 dark:bg-gray-800/80 border-b border-gray-200 dark:border-gray-700">
          <ToolbarBtn title="Undo (Ctrl+Z)" onMouseDown={() => exec('undo')}>
            <Undo2 size={sz} />
          </ToolbarBtn>
          <ToolbarBtn title="Redo (Ctrl+Y)" onMouseDown={() => exec('redo')}>
            <Redo2 size={sz} />
          </ToolbarBtn>
          <Sep />
          <ToolbarBtn title="Bold (Ctrl+B)" active={fmt.bold} onMouseDown={() => exec('bold')}>
            <Bold size={sz} />
          </ToolbarBtn>
          <ToolbarBtn title="Italic (Ctrl+I)" active={fmt.italic} onMouseDown={() => exec('italic')}>
            <Italic size={sz} />
          </ToolbarBtn>
          <ToolbarBtn title="Underline (Ctrl+U)" active={fmt.underline} onMouseDown={() => exec('underline')}>
            <Underline size={sz} />
          </ToolbarBtn>
          <ToolbarBtn title="Strikethrough" active={fmt.strikeThrough} onMouseDown={() => exec('strikeThrough')}>
            <Strikethrough size={sz} />
          </ToolbarBtn>
          <Sep />
          <ToolbarBtn title="Heading 1" active={block === 'h1'} onMouseDown={() => exec('formatBlock', 'h1')}>
            <Heading1 size={sz} />
          </ToolbarBtn>
          <ToolbarBtn title="Heading 2" active={block === 'h2'} onMouseDown={() => exec('formatBlock', 'h2')}>
            <Heading2 size={sz} />
          </ToolbarBtn>
          <ToolbarBtn title="Heading 3" active={block === 'h3'} onMouseDown={() => exec('formatBlock', 'h3')}>
            <Heading3 size={sz} />
          </ToolbarBtn>
          <ToolbarBtn
            title="Paragraph"
            active={block === 'p' || block === '' || block === 'div'}
            onMouseDown={() => exec('formatBlock', 'p')}
          >
            <Pilcrow size={sz} />
          </ToolbarBtn>
          <Sep />
          <ToolbarBtn
            title="Bullet List"
            active={fmt.insertUnorderedList}
            onMouseDown={() => exec('insertUnorderedList')}
          >
            <List size={sz} />
          </ToolbarBtn>
          <ToolbarBtn
            title="Numbered List"
            active={fmt.insertOrderedList}
            onMouseDown={() => exec('insertOrderedList')}
          >
            <ListOrdered size={sz} />
          </ToolbarBtn>
          <ToolbarBtn
            title="Blockquote"
            active={block === 'blockquote'}
            onMouseDown={() => exec('formatBlock', 'blockquote')}
          >
            <Quote size={sz} />
          </ToolbarBtn>
          <ToolbarBtn title="Code Block" active={block === 'pre'} onMouseDown={() => exec('formatBlock', 'pre')}>
            <Code2 size={sz} />
          </ToolbarBtn>
          <Sep />
          <ToolbarBtn title="Align Left" active={fmt.justifyLeft} onMouseDown={() => exec('justifyLeft')}>
            <AlignLeft size={sz} />
          </ToolbarBtn>
          <ToolbarBtn title="Align Center" active={fmt.justifyCenter} onMouseDown={() => exec('justifyCenter')}>
            <AlignCenter size={sz} />
          </ToolbarBtn>
          <ToolbarBtn title="Align Right" active={fmt.justifyRight} onMouseDown={() => exec('justifyRight')}>
            <AlignRight size={sz} />
          </ToolbarBtn>
          <Sep />
          <ToolbarBtn title="Insert Link" onMouseDown={insertLink}>
            <Link2 size={sz} />
          </ToolbarBtn>
          <ToolbarBtn
            title="Upload Image"
            disabled={uploading}
            onMouseDown={() => imageInputRef.current?.click()}
          >
            {uploading ? <Loader2 size={sz} className="animate-spin" /> : <ImageIcon size={sz} />}
          </ToolbarBtn>
          <ToolbarBtn title="Horizontal Rule" onMouseDown={() => exec('insertHorizontalRule')}>
            <Minus size={sz} />
          </ToolbarBtn>
          <Sep />
          {/* Font family */}
          <select
            title="Font Family"
            className="text-xs border border-gray-200 dark:border-gray-700 rounded-md px-1.5 py-1 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 cursor-pointer hover:border-[#006A4E] transition-colors"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) {
                editorRef.current?.focus();
                document.execCommand('fontName', false, e.target.value);
                if (editorRef.current) onChange(editorRef.current.innerHTML);
              }
              e.target.value = '';
            }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <option value="" disabled>Font</option>
            <option value="Arial, sans-serif">Arial</option>
            <option value="'Times New Roman', serif">Times New Roman</option>
            <option value="Georgia, serif">Georgia</option>
            <option value="Verdana, sans-serif">Verdana</option>
            <option value="'Courier New', monospace">Courier New</option>
            <option value="Tahoma, sans-serif">Tahoma</option>
            <option value="Trebuchet MS, sans-serif">Trebuchet MS</option>
            <option value="Impact, sans-serif">Impact</option>
            <option value="'Hind Siliguri', sans-serif">Hind Siliguri (বাংলা)</option>
          </select>
          {/* Font size */}
          <select
            title="Font Size"
            className="text-xs border border-gray-200 dark:border-gray-700 rounded-md px-1.5 py-1 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 cursor-pointer hover:border-[#006A4E] transition-colors"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) applyFontSize(e.target.value);
              e.target.value = '';
            }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <option value="" disabled>
              Font Size
            </option>
            <option value="11px">Tiny (11px)</option>
            <option value="13px">Small (13px)</option>
            <option value="15px">Normal (15px)</option>
            <option value="18px">Medium (18px)</option>
            <option value="22px">Large (22px)</option>
            <option value="28px">X-Large (28px)</option>
            <option value="36px">Huge (36px)</option>
          </select>
          {/* Text color */}
          <label
            title="Text Color"
            className="relative p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-1 transition-colors"
            onMouseDown={(e) => e.preventDefault()}
          >
            <span className="text-xs font-bold leading-none" style={{ color: '#006A4E', textDecoration: 'underline 2px' }}>
              A
            </span>
            <input
              ref={colorInputRef}
              type="color"
              defaultValue="#006A4E"
              className="sr-only"
              onMouseDown={(e) => e.stopPropagation()}
              onChange={(e) => {
                editorRef.current?.focus();
                document.execCommand('foreColor', false, e.target.value);
                if (editorRef.current) onChange(editorRef.current.innerHTML);
              }}
            />
          </label>
          {/* Highlight color */}
          <label
            title="Highlight Color"
            className="relative p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer transition-colors"
            onMouseDown={(e) => e.preventDefault()}
          >
            <span
              className="text-xs font-bold leading-none"
              style={{ backgroundColor: '#fef08a', padding: '1px 3px', borderRadius: '2px' }}
            >
              H
            </span>
            <input
              type="color"
              defaultValue="#fef08a"
              className="sr-only"
              onMouseDown={(e) => e.stopPropagation()}
              onChange={(e) => {
                editorRef.current?.focus();
                document.execCommand('hiliteColor', false, e.target.value);
                if (editorRef.current) onChange(editorRef.current.innerHTML);
              }}
            />
          </label>
        </div>

        {/* Editor area */}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          data-placeholder={placeholder}
          className="rte-editor p-4 text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-900 overflow-y-auto text-sm leading-relaxed"
          style={{ minHeight }}
          onInput={() => {
            if (editorRef.current) onChange(editorRef.current.innerHTML);
            refreshFmt();
          }}
          onKeyUp={refreshFmt}
          onMouseUp={refreshFmt}
          onFocus={() => {
            isFocused.current = true;
            refreshFmt();
          }}
          onBlur={() => {
            isFocused.current = false;
          }}
          onPaste={handlePaste}
        />

        {/* Status bar */}
        <div className="px-4 py-1.5 bg-gray-50 dark:bg-gray-800/60 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <span className="text-xs text-gray-400">
            {value.replace(/<[^>]*>/g, '').length} characters
          </span>
          <span className="text-xs text-gray-400">Rich Text Editor</span>
        </div>

        {/* Hidden file input */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadImage(file);
            e.target.value = '';
          }}
        />
      </div>
    </>
  );
}
