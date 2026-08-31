'use client';

import { useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Bold, Italic, Underline, List, ListOrdered, Link as LinkIcon,
  Heading1, Heading2, Heading3, AlignLeft, AlignCenter, AlignRight,
  Image as ImageIcon, Quote, Undo, Redo, Type,
} from 'lucide-react';

interface EmailEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export default function EmailEditor({ value, onChange, placeholder }: EmailEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isInternalChange = useRef(false);

  // Sync external value to editor (only when not from user input)
  useEffect(() => {
    if (editorRef.current && !isInternalChange.current && value !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = value || '';
    }
    isInternalChange.current = false;
  }, [value]);

  const exec = (command: string, val?: string) => {
    document.execCommand(command, false, val);
    if (editorRef.current) {
      isInternalChange.current = true;
      onChange(editorRef.current.innerHTML);
    }
  };

  const handleInput = () => {
    if (editorRef.current) {
      isInternalChange.current = true;
      onChange(editorRef.current.innerHTML);
    }
  };

  const insertLink = () => {
    const url = prompt('Enter URL:', 'https://');
    if (url) exec('createLink', url);
  };

  const insertImage = () => {
    const url = prompt('Enter image URL:', 'https://');
    if (url) exec('insertImage', url);
  };

  const formatBlock = (tag: string) => {
    exec('formatBlock', tag);
  };

  const toolBtn = (icon: React.ReactNode, action: () => void, label: string) => (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); action(); }}
      title={label}
      className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
    >
      {icon}
    </button>
  );

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-0.5 p-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex-wrap">
        {toolBtn(<Bold className="w-4 h-4" />, () => exec('bold'), 'Bold')}
        {toolBtn(<Italic className="w-4 h-4" />, () => exec('italic'), 'Italic')}
        {toolBtn(<Underline className="w-4 h-4" />, () => exec('underline'), 'Underline')}
        <div className="w-px h-6 bg-gray-200 dark:bg-gray-600 mx-1" />
        {toolBtn(<Heading1 className="w-4 h-4" />, () => formatBlock('<h1>'), 'Heading 1')}
        {toolBtn(<Heading2 className="w-4 h-4" />, () => formatBlock('<h2>'), 'Heading 2')}
        {toolBtn(<Heading3 className="w-4 h-4" />, () => formatBlock('<h3>'), 'Heading 3')}
        {toolBtn(<Type className="w-4 h-4" />, () => formatBlock('<p>'), 'Paragraph')}
        <div className="w-px h-6 bg-gray-200 dark:bg-gray-600 mx-1" />
        {toolBtn(<List className="w-4 h-4" />, () => exec('insertUnorderedList'), 'Bullet List')}
        {toolBtn(<ListOrdered className="w-4 h-4" />, () => exec('insertOrderedList'), 'Numbered List')}
        {toolBtn(<Quote className="w-4 h-4" />, () => formatBlock('<blockquote>'), 'Quote')}
        <div className="w-px h-6 bg-gray-200 dark:bg-gray-600 mx-1" />
        {toolBtn(<AlignLeft className="w-4 h-4" />, () => exec('justifyLeft'), 'Align Left')}
        {toolBtn(<AlignCenter className="w-4 h-4" />, () => exec('justifyCenter'), 'Align Center')}
        {toolBtn(<AlignRight className="w-4 h-4" />, () => exec('justifyRight'), 'Align Right')}
        <div className="w-px h-6 bg-gray-200 dark:bg-gray-600 mx-1" />
        {toolBtn(<LinkIcon className="w-4 h-4" />, insertLink, 'Insert Link')}
        {toolBtn(<ImageIcon className="w-4 h-4" />, insertImage, 'Insert Image')}
        <div className="w-px h-6 bg-gray-200 dark:bg-gray-600 mx-1" />
        {toolBtn(<Undo className="w-4 h-4" />, () => exec('undo'), 'Undo')}
        {toolBtn(<Redo className="w-4 h-4" />, () => exec('redo'), 'Redo')}
      </div>

      {/* Editable area */}
      <div
        ref={editorRef}
        contentEditable
        onInput={handleInput}
        data-placeholder={placeholder || 'Write your email content here...'}
        className="min-h-[300px] p-4 outline-none prose prose-sm max-w-none dark:prose-invert focus:outline-none
          [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-gray-900 [&_h1]:dark:text-white [&_h1]:mt-4 [&_h1]:mb-2
          [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gray-800 [&_h2]:dark:text-gray-200 [&_h2]:mt-3 [&_h2]:mb-2
          [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-gray-700 [&_h3]:dark:text-gray-300 [&_h3]:mt-2 [&_h3]:mb-1
          [&_p]:text-gray-600 [&_p]:dark:text-gray-400 [&_p]:leading-relaxed
          [&_a]:text-[#006A4E] [&_a]:underline
          [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6
          [&_blockquote]:border-l-4 [&_blockquote]:border-[#006A4E] [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-gray-500
          [&_img]:max-w-full [&_img]:rounded-lg
          empty:before:content-[attr(data-placeholder)] empty:before:text-gray-400 empty:before:italic"
        style={{ wordBreak: 'break-word' }}
      />
    </div>
  );
}
