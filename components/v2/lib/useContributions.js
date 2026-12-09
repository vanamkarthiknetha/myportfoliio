import { useEffect, useState } from "react";
import { GITHUB_USER } from "@/components/v2/lib/constants";

// Last-year GitHub contribution total, fetched once per page load and shared by
// the navbar hover card and the activity section.
let cache;
const load = () => {
  if (!cache) {
    cache = fetch(
      `https://github-contributions-api.jogruber.com/v4/${GITHUB_USER}?y=last`
    )
      .then((r) => r.json())
      .then((d) =>
        Array.isArray(d?.contributions)
          ? d.contributions.reduce((sum, c) => sum + (c.count || 0), 0)
          : null
      )
      .catch(() => null);
  }
  return cache;
};

export const formatCompact = (n) =>
  n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K` : String(n);

export default function useContributions() {
  const [total, setTotal] = useState(null);
  useEffect(() => {
    let live = true;
    load().then((t) => live && setTotal(t));
    return () => {
      live = false;
    };
  }, []);
  return total;
}
