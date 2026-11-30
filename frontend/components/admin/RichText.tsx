'use client';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import { Bold, Italic, Heading2, Heading3, List, ListOrdered, Quote, Link2, ImageIcon, Table2 } from 'lucide-react';

export function RichText({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ heading: { levels: [2, 3, 4] } }), Link.configure({ openOnClick: false }), Image, Table, TableRow, TableHeader, TableCell],
    content: value,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: { attributes: { class: 'prose-cms min-h-[180px] px-4 py-3 focus:outline-none' } },
  });
  if (!editor) return <div className="field min-h-[220px]" />;
  const B = ({ on, active, label, children }: { on: () => void; active?: boolean; label: string; children: React.ReactNode }) => (
    <button type="button" onClick={on} aria-label={label} title={label} className={`p-1.5 ${active ? 'bg-ink text-paper' : 'hover:bg-paper-2'}`}>{children}</button>);
  return (
    <div className="border border-line bg-white/70">
      <div className="flex flex-wrap gap-0.5 border-b border-line p-1">
        <B label="Bold" on={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')}><Bold size={16} /></B>
        <B label="Italic" on={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')}><Italic size={16} /></B>
        <B label="Heading 2" on={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })}><Heading2 size={16} /></B>
        <B label="Heading 3" on={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })}><Heading3 size={16} /></B>
        <B label="Bullet list" on={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')}><List size={16} /></B>
        <B label="Numbered list" on={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')}><ListOrdered size={16} /></B>
        <B label="Quote" on={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')}><Quote size={16} /></B>
        <B label="Link" on={() => { const u = window.prompt('Link URL (https://...)'); if (u) editor.chain().focus().setLink({ href: u }).run(); else editor.chain().focus().unsetLink().run(); }} active={editor.isActive('link')}><Link2 size={16} /></B>
        <B label="Image by URL" on={() => { const u = window.prompt('Image URL (use the Media library path, e.g. /uploads/...)'); if (u) editor.chain().focus().setImage({ src: u }).run(); }}><ImageIcon size={16} /></B>
        <B label="Table" on={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><Table2 size={16} /></B>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
