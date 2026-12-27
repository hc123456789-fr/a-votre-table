export interface Question { q: string; a: string }

const Questions = ({ items }: { items: Question[] }) => (
  <div className="border-b border-foreground/25">
    {items.map((item, i) => (
      <details key={item.q} open={i === 0} className="border-t border-foreground/25">
        <summary className="cursor-pointer py-5 font-semibold">{item.q}</summary>
        <p className="max-w-[62ch] pb-6">{item.a}</p>
      </details>
    ))}
  </div>
);

export default Questions;
