import { Plus } from 'lucide-react';
import { faqs } from '@/data/programmes';

export function Faq() {
  return <section className="faq section-rail" id="questions"><div><span className="eyebrow">04 / A LITTLE GUIDANCE</span><h2>Before you begin.</h2><p>A few things you might be wondering.</p></div><div className="faq-list">{faqs.map(faq => <details key={faq.question}><summary>{faq.question}<Plus size={18} /></summary><p>{faq.answer}</p></details>)}</div></section>;
}
