import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function Accordion({ items = [] }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="accordion">
      {items.map((item, index) => {
        const open = openIndex === index;
        return (
          <div key={item.question} className={`accordion__item ${open ? 'is-open' : ''}`}>
            <button
              type="button"
              className="accordion__trigger"
              onClick={() => setOpenIndex(open ? -1 : index)}
              aria-expanded={open}
            >
              <span>{item.question}</span>
              <span className="accordion__icon" aria-hidden="true">
                <ChevronDown size={18} />
              </span>
            </button>
            <div className="accordion__panel" hidden={!open}>
              <p>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
