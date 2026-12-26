const ARTICLES = [
  {
    kicker: "WedConnect Guide",
    title: "Just engaged",
    readTime: "2 min read",
    headline: "Just engaged? What to do first.",
    gradient: "linear-gradient(135deg, #3d483c, #273127)",
  },
  {
    kicker: "WedConnect Guide",
    title: "Budgeting",
    readTime: "3 min read",
    headline: "Wedding budgeting: where the money really goes.",
    gradient: "linear-gradient(135deg, #974853, #702e38)",
  },
  {
    kicker: "WedConnect Guide",
    title: "Choosing a venue",
    readTime: "4 min read",
    headline: "Choosing a wedding venue: where to start.",
    gradient: "linear-gradient(135deg, #b68769, #8d6247)",
  },
];

export function IdeasAdvice() {
  return (
    <section id="ideas" className="mx-auto max-w-[1400px] scroll-mt-28 px-6 py-20">
      <div className="mb-10">
        <h2 className="font-display text-3xl font-normal sm:text-4xl">Ideas &amp; advice.</h2>
      </div>
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
        {ARTICLES.map((article) => (
          <div key={article.title} className="flex flex-col">
            <div
              className="flex h-[220px] flex-col justify-end rounded-[20px] p-6"
              style={{ background: article.gradient }}
            >
              <p className="eyebrow mb-2 text-white/90">{article.kicker}</p>
              <p className="font-display text-2xl italic text-white">{article.title}</p>
            </div>
            <p className="mt-4 text-xs uppercase tracking-wide text-champagne-accent">{article.readTime}</p>
            <h3 className="mt-1 font-display text-lg font-normal leading-snug text-ink-primary">{article.headline}</h3>
          </div>
        ))}
      </div>
    </section>
  );
}
