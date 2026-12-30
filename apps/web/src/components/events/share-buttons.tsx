import { useState } from 'react';
import { MessageCircle, Facebook, Twitter, Link2, Check } from 'lucide-react';

export function ShareButtons({ title, path, kind = 'event' }: { title: string; path: string; kind?: 'event' | 'programme' }) {
  const [copied, setCopied] = useState(false);
  const url = new URL(path, 'https://dycdenver.org').toString();
  const text = `${title} — Om Yoga Denver`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <div className="share-buttons">
      <span>Share this {kind}</span>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on WhatsApp"
      >
        <MessageCircle size={18} />
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on Facebook"
      >
        <Facebook size={18} />
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X"
      >
        <Twitter size={18} />
      </a>
      <button type="button" onClick={copy} aria-label="Copy link">
        {copied ? <Check size={18} /> : <Link2 size={18} />}
      </button>
    </div>
  );
}
