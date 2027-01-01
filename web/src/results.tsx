import { Link } from "@tanstack/react-router";
import { REPO, copy } from "./copy";
import { best, isSample, meta, privacy, taskCount, TRACKS, type Lang } from "./data";

const formats = (locale: string) => {
  const decimals = (digits: number) => new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const usd = new Intl.NumberFormat(locale, { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol" });
  return {
    score: (value: number) => decimals(1).format(value),
    seconds: (value: number) => `${decimals(0).format(value)}\u202fs`,
    cost: (value: number) => usd.format(value),
    date: (iso: string) => new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(iso)),
  };
};

const Wordmark = ({ color }: { color: "black" | "white" }) => (
  <a href="https://9010.berlin" className="wordmark" aria-label="90/10">
    <img src={`/wordmark-${color}.svg`} alt="90/10" width={79} height={24} />
  </a>
);

export function Results({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const f = formats(t.locale);
  return (
    <>
      {isSample && (
        <div className="banner" role="status">
          <div className="container">{t.sample}</div>
        </div>
      )}
      <header className="container header">
        <Wordmark color="black" />
        <Link to={t.switchTo.to} hrefLang={lang === "en" ? "de" : "en"} aria-label={t.switchTo.label} className="lang">
          {t.switchTo.short}
        </Link>
      </header>
      <main>
        <section className="container hero">
          <h1>{t.title}</h1>
          <p className="lead">{t.lead}</p>
          <div className="split" aria-hidden="true">
            <div className="split-routine"><span>{t.routine}</span></div>
            <div className="split-last"><span>{t.last}</span></div>
          </div>
        </section>
        <div className="slash-band" aria-hidden="true" />
        <section className="container results">
          <h2>{t.results}</h2>
          <p className="intro">{t.scale}</p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <td />
                  {best.map(({ name, effort }) => (
                    <th key={name} scope="col">
                      {name}
                      {effort && <span className="effort">{effort}</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="overall">
                  <th scope="row">{t.overall}</th>
                  {best.map(({ name, overall }) => <td key={name}>{f.score(overall.score)}</td>)}
                </tr>
                {privacy &&
                  (["zdr", "eu"] as const).map((key) => (
                    <tr key={key}>
                      <th scope="row">
                        {t.privacy[key].name}
                        <span className="track-text">{t.privacy[key].text}</span>
                      </th>
                      {best.map(({ id, name }) => {
                        const offered = privacy?.models[id]?.[key];
                        return <td key={name}>{offered === undefined ? "–" : <span className={offered ? "tag yes" : "tag"}>{offered ? t.yes : t.no}</span>}</td>;
                      })}
                    </tr>
                  ))}
                {TRACKS.map((track) => (
                  <tr key={track}>
                    <th scope="row">
                      {t.tracks[track].name}
                      <span className="track-text">{t.tracks[track].text}</span>
                    </th>
                    {best.map(({ name, cells }) => <td key={name}>{cells[track] ? f.score(cells[track].score) : "–"}</td>)}
                  </tr>
                ))}
              </tbody>
              <tbody className="totals">
                <tr>
                  <th scope="row">{t.seconds}</th>
                  {best.map(({ name, overall }) => <td key={name}>{f.seconds(overall.seconds)}</td>)}
                </tr>
                <tr>
                  <th scope="row">{t.costUsd}</th>
                  {best.map(({ name, overall }) => <td key={name}>{f.cost(overall.costUsd)}</td>)}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="method">
            {t.method(taskCount)} {meta?.samples === 1 && t.oneSample}
          </p>
          {privacy && <p className="method">{t.privacyNote(f.date(privacy.checked))}</p>}
          <p className="repo-link"><a href={REPO}>{t.repoLink} →</a></p>
        </section>
      </main>
      <footer className="footer">
        <div className="container footer-row">
          <div>
            <Wordmark color="white" />
            <p>{t.footer}</p>
          </div>
          {meta && <p className="run">{[meta.version && `Version ${meta.version}`, f.date(meta.date)].filter(Boolean).join(" · ")}</p>}
        </div>
      </footer>
    </>
  );
}
