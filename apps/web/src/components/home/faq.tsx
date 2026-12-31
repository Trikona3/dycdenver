import { Plus } from 'lucide-react';
import { faqs } from '@/data/programmes';

export function Faq() {
  return <section className="faq section-rail" id="questions"><h2>Before you begin.</h2><div className="faq-list">{faqs.map(faq => <details key={faq.question}><summary>{faq.question}<Plus size={18} /></summary><p>{faq.answer}</p></details>)}</div></section>;
}
