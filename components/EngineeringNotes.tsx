import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const notes = [
  {
    number: "01",
    category: "Financial workflows",
    title: "Why invoice matching should not be delegated to an LLM",
    summary: "Use language models for interpretation and evidence gathering. Keep monetary arithmetic, tolerance checks and approval boundaries deterministic.",
    href: "/work/p2p-agent",
    link: "P2P Agent case study",
  },
  {
    number: "02",
    category: "AI evaluation",
    title: "An agent should not grade its own accounting decisions",
    summary: "Separate the agent proposal from the evaluator. Replay journal entries against ledger invariants and compare the resulting balances with expected outcomes.",
    href: "/work/finance-eval",
    link: "Finance Eval case study",
  },
  {
    number: "03",
    category: "Real-time voice systems",
    title: "Transcript text is not automatically trustworthy evidence",
    summary: "Keep browser-submitted text separate from worker-originated transcripts. Only trusted, final candidate turns should support an assessment.",
    href: "/work/interview-shala",
    link: "Interview Shala case study",
  },
];

export default function EngineeringNotes() {
  return (
    <section className="section-pad engineering-notes-section">
      <div className="container">
        <div className="notes-header">
          <div>
            <span className="section-kicker">How I approach engineering</span>
            <h2 className="section-heading-large">Engineering decisions</h2>
            <p className="section-description">
              A few concrete decisions behind the systems I build, and the trade-offs that make them reliable.
            </p>
          </div>
        </div>

        <div className="notes-grid">
          {notes.map((note) => (
            <article className="note-card" key={note.number}>
              <div className="note-meta">
                <span className="note-number mono">{note.number}</span>
                <span className="note-category mono">{note.category}</span>
              </div>
              <h3>{note.title}</h3>
              <p>{note.summary}</p>
              <Link href={note.href} className="note-link">
                {note.link} <ArrowUpRight size={15} />
              </Link>
            </article>
          ))}
        </div>
      </div>

      <style jsx>{`
        .engineering-notes-section {
          background: #f3efe8;
          border-bottom: 1px solid var(--border-light);
        }

        .notes-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 2.5rem;
        }

        .notes-header > div {
          max-width: 760px;
        }

        .notes-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 1rem;
        }

        .note-card {
          display: flex;
          flex-direction: column;
          min-height: 270px;
          padding: 1.5rem;
          background: #fff;
          border: 1px solid var(--border-light);
          border-radius: var(--radius-md);
        }

        .note-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
        }

        .note-number {
          color: var(--accent);
          font-size: 0.78rem;
          font-weight: 700;
        }

        .note-category {
          color: var(--text-muted);
          font-size: 0.68rem;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        .note-card h3 {
          font-family: var(--font-serif);
          font-size: 1.45rem;
          font-weight: 500;
          line-height: 1.25;
          margin-bottom: 0.85rem;
        }

        .note-card p {
          font-size: 0.95rem;
          line-height: 1.65;
          margin-bottom: 1.5rem;
        }

        .note-link {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          width: fit-content;
          margin-top: auto;
          font-size: 0.88rem;
          font-weight: 650;
          color: var(--text-primary);
          border-bottom: 1px solid var(--text-primary);
          padding-bottom: 0.15rem;
        }

        .note-link:hover {
          color: var(--accent);
          border-color: var(--accent);
        }

        @media (max-width: 900px) {
          .notes-grid {
            grid-template-columns: 1fr;
          }

          .note-card {
            min-height: 0;
          }
        }
      `}</style>
    </section>
  );
}
