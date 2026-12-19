"use client";

import { useState, useEffect } from "react";

export default function TechNewsWidget() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch live stories from Hacker News Public REST API
  const getArticles = async () => {
    // Free public REST endpoint querying trending startup stories
    const response = await fetch(
      "https://hn.algolia.com/api/v1/search?query=startup&tags=story&hitsPerPage=6"
    );
    if (!response.ok) {
      throw new Error("Failed to fetch public news feed");
    }
    const data = await response.json();
    return data.hits || [];
  };

  const fetchNews = async () => {
    setLoading(true);
    setError(null);
    try {
      setArticles(await getArticles());
    } catch (err) {
      console.error("Public REST API error:", err);
      setError("Unable to load live startup news.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isCurrent = true;

    const loadInitialNews = async () => {
      try {
        const latestArticles = await getArticles();
        if (isCurrent) setArticles(latestArticles);
      } catch (err) {
        console.error("Public REST API error:", err);
        if (isCurrent) setError("Unable to load live startup news.");
      } finally {
        if (isCurrent) setLoading(false);
      }
    };

    loadInitialNews();
    return () => {
      isCurrent = false;
    };
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Section Header with API Status Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400 mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Public REST API Live Feed (Hacker News)
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">
            Live Startup & Venture News
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time feed fetched dynamically via external REST API integration.
          </p>
        </div>

        <button
          onClick={fetchNews}
          className="self-start rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white transition"
        >
          ↻ Refresh API
        </button>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-28 rounded-xl border border-slate-800 bg-slate-900/40 p-4 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-center text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* Articles Grid */}
      {!loading && !error && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((item) => (
            <a
              key={item.objectID}
              href={item.url || `https://news.ycombinator.com/item?id=${item.objectID}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-[#0d131f]/70 p-4 transition hover:-translate-y-0.5 hover:border-slate-700 hover:bg-[#111928]"
            >
              <div>
                <h3 className="text-xs font-semibold text-slate-200 line-clamp-2 group-hover:text-indigo-300 transition-colors">
                  {item.title}
                </h3>
                <p className="mt-2 text-[11px] text-slate-500">
                  By {item.author}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[10px] text-slate-400">
                <span className="text-emerald-400 font-medium">▲ {item.points || 0} points</span>
                <span>{item.num_comments || 0} comments</span>
                <span className="text-indigo-400">Read ↗</span>
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  );
}
