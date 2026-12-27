export interface Question { q: string; a: string }

const Questions = ({ items }: { items: Question[] }) => (
  <div className="border-b border-foreground/20">
    {items.map((item, i) => (
      <details key={item.q} open={i === 0} className="question border-t border-foreground/20">
        <summary>
          {item.q}
          <span className="question-signe" aria-hidden="true" />
        </summary>
        <p className="max-w-[62ch] pb-7 pr-12">{item.a}</p>
      </details>
    ))}
  </div>
);

export default Questions;
