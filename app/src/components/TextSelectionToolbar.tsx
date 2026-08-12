import { useEffect, useRef, useState, type RefObject } from 'react';
import { CornerDownRight } from 'lucide-react';
import IconBox from './IconBox';

const HIGHLIGHT_COLORS = ['#22c55e', '#3b82f6', '#ef4444', '#f97316'];

type TextSelectionToolbarProps = {
  /** the scrollable/text container selection is scoped to */
  containerRef: RefObject<HTMLElement | null>;
  onFollowUp: (selectedText: string) => void;
  onCheckSources: () => void;
};

/**
 * Watches for a text selection inside `containerRef` and shows a floating toolbar
 * near it: 4 highlighter colors, "Follow up" (sends the selected text to the
 * composer), and "Check Sources" (flashes a source card in the sources panel).
 */
export default function TextSelectionToolbar({ containerRef, onFollowUp, onCheckSources }: TextSelectionToolbarProps) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const rangeRef = useRef<Range | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleMouseUp = () => {
      // Defer a tick so the browser has finished committing the selection.
      window.setTimeout(() => {
        const selection = window.getSelection();
        if (!selection || selection.isCollapsed || selection.rangeCount === 0) return;
        const range = selection.getRangeAt(0);
        if (!container.contains(range.commonAncestorContainer)) return;
        const rect = range.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;
        rangeRef.current = range.cloneRange();
        setPos({ top: rect.top - 44, left: Math.max(8, rect.left) });
      }, 0);
    };

    const hide = () => {
      setPos(null);
      rangeRef.current = null;
    };

    document.addEventListener('mouseup', handleMouseUp);
    container.addEventListener('scroll', hide);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      container.removeEventListener('scroll', hide);
    };
  }, [containerRef]);

  const applyHighlight = (color: string) => {
    const range = rangeRef.current;
    if (!range) return;

    // A real-world selection routinely crosses element boundaries (spans two <li>s,
    // dips into a citation badge, etc). `range.surroundContents()` throws the moment
    // that happens. The fix isn't to extract-and-reinsert the whole selection —
    // extractContents on a multi-container range returns a *structural* fragment
    // (partial clones of the ancestor <p>/<ul>/<li> chain), and re-inserting that
    // at a single collapsed point creates invalid nested structure and silently
    // drops content. Instead, wrap each intersected text node *in place*, one at a
    // time, using a fresh sub-range clamped to just that node — surroundContents
    // always succeeds on a range confined to a single text node, and nothing ever
    // leaves the DOM, so there's no way to lose the surrounding text.
    const root = range.commonAncestorContainer;
    const targets: Text[] = [];
    if (root.nodeType === Node.TEXT_NODE) {
      targets.push(root as Text);
    } else {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        if (range.intersectsNode(node)) targets.push(node as Text);
      }
    }

    for (const textNode of targets) {
      const localStart = textNode === range.startContainer ? range.startOffset : 0;
      const localEnd = textNode === range.endContainer ? range.endOffset : textNode.length;
      if (localStart >= localEnd) continue;

      const subRange = document.createRange();
      subRange.setStart(textNode, localStart);
      subRange.setEnd(textNode, localEnd);

      const span = document.createElement('span');
      span.style.backgroundColor = color;
      span.style.mixBlendMode = 'lighten';
      span.style.borderRadius = '2px';
      subRange.surroundContents(span);
    }

    window.getSelection()?.removeAllRanges();
    setPos(null);
    rangeRef.current = null;
  };

  const handleFollowUp = () => {
    const text = rangeRef.current?.toString() ?? '';
    onFollowUp(text);
    window.getSelection()?.removeAllRanges();
    setPos(null);
    rangeRef.current = null;
  };

  const handleCheckSources = () => {
    onCheckSources();
    window.getSelection()?.removeAllRanges();
    setPos(null);
    rangeRef.current = null;
  };

  if (!pos) return null;

  return (
    <div
      className="fixed z-50 flex items-center overflow-clip rounded-[6px] border border-white/10 bg-canvas shadow-[0px_4px_12px_0px_rgba(0,0,0,0.4)]"
      style={{ top: pos.top, left: pos.left }}
    >
      <div className="flex items-center gap-[8px] border-r border-white/10 px-[10px] py-[6px]">
        {HIGHLIGHT_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => applyHighlight(color)}
            className="size-[16px] shrink-0 rounded-full transition-transform hover:scale-110"
            style={{ backgroundColor: color }}
            aria-label={`Highlight in ${color}`}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={handleFollowUp}
        className="flex shrink-0 items-center gap-[10px] border-r border-white/10 px-[10px] py-[6px] hover:bg-white/[0.06]"
      >
        <IconBox icon={CornerDownRight} size={18} className="text-text-primary" />
        <span className="text-[12px] font-normal text-white whitespace-nowrap">Follow up</span>
      </button>
      <button
        type="button"
        onClick={handleCheckSources}
        className="shrink-0 px-[10px] py-[6px] text-[12px] font-normal text-white whitespace-nowrap hover:bg-white/[0.06]"
      >
        Check Sources
      </button>
    </div>
  );
}
