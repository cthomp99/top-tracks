import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";

type SpotifyImage = { url: string; width: number; height: number };
type SpotifyArtist = { id: string; name: string; images?: SpotifyImage[]; external_urls?: { spotify: string } };
type SpotifyTrack = {
  id: string;
  name: string;
  artists: SpotifyArtist[];
  album: { images: SpotifyImage[]; release_date: string };
  external_urls: { spotify: string };
};

async function fetchTopTracks(token: string, timeRange: string) {
  const url = new URL("https://api.spotify.com/v1/me/top/tracks");
  url.searchParams.set("time_range", timeRange);
  url.searchParams.set("limit", "50");
  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Spotify error ${res.status}: ${err}`);
  }
  const data = (await res.json()) as { items: SpotifyTrack[] };
  return data.items;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const yearParam = searchParams.get("year");
  const filterYear = yearParam && yearParam !== "all" ? yearParam : "all";

  const session = await getServerSession(authOptions);
  if (!session || !(session as any).accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const accessToken = (session as any).accessToken as string;
  const ranges = ["medium_term", "short_term", "long_term"] as const;

  try {
    const [medium, short, long] = await Promise.all([
      fetchTopTracks(accessToken, ranges[0]),
      fetchTopTracks(accessToken, ranges[1]),
      fetchTopTracks(accessToken, ranges[2]),
    ]);

    const tracksByRange: Record<string, SpotifyTrack[]> = {
      medium_term: medium,
      short_term: short,
      long_term: long,
    };

    // Merge tracks with same priority logic and filter by year when provided
    const merged: Record<string, SpotifyTrack> = {};
    for (const r of ranges) {
      for (const t of tracksByRange[r]) {
        const rd = t.album.release_date || "";
        const y = rd.slice(0, 4);
        if (filterYear !== "all" && y !== filterYear) continue;
        if (!merged[t.id]) merged[t.id] = t;
      }
    }

    // Aggregate artist occurrences based on the merged track list
    const artistMap: Record<string, { id: string; name: string; count: number }> = {};
    Object.values(merged).forEach((t) => {
      t.artists.forEach((a) => {
        if (!artistMap[a.id]) artistMap[a.id] = { id: a.id, name: a.name, count: 0 };
        artistMap[a.id].count += 1;
      });
    });

    const topArtists = Object.values(artistMap)
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, 10);

    return NextResponse.json({ items: topArtists, meta: { year: filterYear } });
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}


