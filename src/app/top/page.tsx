"use client";
import styles from "./top.module.css";
import { useEffect, useMemo, useState } from "react";

type Track = {
  id: string;
  name: string;
  artists: string[];
  image: string | null;
  release_date: string;
  url: string;
};

type Artist = { id: string; name: string; count: number };

async function fetchTopTracks(year?: string, limit?: number): Promise<{ items: Track[]; meta?: any }> {
  const params = new URLSearchParams();
  if (year) params.set("year", year);
  if (limit) params.set("limit", limit.toString());
  const res = await fetch(`/api/top-tracks?${params.toString()}`, { cache: "no-store" });
  if (!res.ok) return { items: [] };
  return (await res.json()) as { items: Track[]; meta?: any };
}

export default function TopPage() {
  const [year, setYear] = useState<string | undefined>(undefined);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [meta, setMeta] = useState<any>({});
  const [artists, setArtists] = useState<Artist[]>([]);

  // Initialize from URL
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const y = sp.get("year") || undefined;
    setYear(y);
  }, []);

  useEffect(() => {
    fetchTopTracks(year).then(({ items, meta }) => {
      setTracks(items);
      setMeta(meta);
    });
    fetch(`/api/top-artists${year ? `?year=${year}` : ""}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setArtists(d.items ?? []));
  }, [year ?? "all"]);

  const availableYears: string[] = useMemo(() => meta?.availableYears ?? [], [meta]);

  function onChangeYear(next: string) {
    const val = next === "all" ? undefined : next;
    setYear(val);
    const url = new URL(window.location.href);
    if (val) url.searchParams.set("year", val);
    else url.searchParams.delete("year");
    window.history.replaceState({}, "", url.toString());
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Your Top 2025 Tracks</h1>
      <div className={styles.controls}>
        <label>
          Year:
          <select
            className={styles.select}
            value={year ?? "all"}
            onChange={(e) => onChangeYear(e.target.value)}
          >
            <option value="all">All</option>
            {availableYears.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </label>
        <a href="/top50" className={styles.top50Link}>View Top 50 →</a>
      </div>

      {tracks.length === 0 ? (
        <p className={styles.empty}>
          No {meta?.year ?? "2025"} tracks found in your top plays. Try a different
          time range in Spotify or check another year by adding ?year=2024 (or
          ?year=all) to the URL.
        </p>
      ) : (
        <div className={styles.grid3}>
          <ol className={styles.list}>
            {tracks.slice(0, 10).map((t, idx) => (
              <li key={t.id} className={styles.item}>
                <div className={styles.rank}>{idx + 1}</div>
                {t.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.image} alt={t.name} className={styles.art} />
                )}
                <div className={styles.meta}>
                  <a href={t.url} target="_blank" rel="noreferrer" className={styles.name}>
                    {t.name}
                  </a>
                  <div className={styles.artists}>{t.artists.join(", ")}</div>
                  <div className={styles.release}>{t.release_date}</div>
                </div>
              </li>
            ))}
          </ol>
          <ol className={styles.list}>
            {tracks.slice(10, 20).map((t, idx) => (
              <li key={t.id} className={styles.item}>
                <div className={styles.rank}>{10 + idx + 1}</div>
                {t.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.image} alt={t.name} className={styles.art} />
                )}
                <div className={styles.meta}>
                  <a href={t.url} target="_blank" rel="noreferrer" className={styles.name}>
                    {t.name}
                  </a>
                  <div className={styles.artists}>{t.artists.join(", ")}</div>
                  <div className={styles.release}>{t.release_date}</div>
                </div>
              </li>
            ))}
          </ol>
          <div className={styles.artistsPanel}>
            <h2 className={styles.subtitle}>Top Artists</h2>
            {artists.length === 0 ? (
              <p className={styles.empty}>No artists found.</p>
            ) : (
              <ol className={styles.artistList}>
                {artists.map((a, idx) => (
                  <li key={a.id} className={styles.artistItem}>
                    <div className={styles.rank}>{idx + 1}</div>
                    <div className={styles.artistName}>{a.name}</div>
                    <div className={styles.artistCount}>{a.count} tracks</div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


