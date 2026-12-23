import React, { useId, useState } from "react";
import { ChevronDown } from "lucide-react-native";
export default function WebsiteFaq({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="faq-item" data-open={open}>
      <button
        id={id + "-question"}
        type="button"
        className="faq-question"
        aria-expanded={open}
        aria-controls={id + "-answer"}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{question}</span>
        <ChevronDown size={18} aria-hidden={true} />
      </button>
      <div
        id={id + "-answer"}
        className={"faq-answer" + (open ? " is-open" : "")}
        role="region"
        aria-labelledby={id + "-question"}
        aria-hidden={!open}
        inert={!open}
      >
        <div className="faq-answer-inner">
          <p>{answer}</p>
        </div>
      </div>
    </div>
  );
}
