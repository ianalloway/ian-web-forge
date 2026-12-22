import { Link, useNavigate } from "react-router-dom";
import { CATEGORIES } from "@/lib/experimentCategories";
import { findExperiment, randomExperiment, relatedExperiments } from "@/lib/experiments";

function split(title: string) {
  const [name, ...rest] = title.split(" — ");
  return { name, tagline: rest.join(" — ") };
}

/**
 * "Keep exploring" strip under every experiment: three neighbours from the
 * same category, a random jump and a way back to the full index. Rendered by
 * App.tsx for every route in the experiment catalog, so pages need no change.
 */
export default function ExperimentFooter({ path }: { path: string }) {
  const navigate = useNavigate();
  const current = findExperiment(path);
  if (!current) return null;
  const related = relatedExperiments(path);
  const category = CATEGORIES.find((c) => c.id === current.category);

  return (
    <nav
      aria-label="More experiments"
      className="bg-background text-primary font-mono border-t border-primary/20 px-4 py-8"
    >
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
          <h2 className="text-xs tracking-widest text-primary/70">
            MORE IN {category?.label.toUpperCase() ?? "THE LAB"}
          </h2>
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              onClick={() => navigate(randomExperiment(path).path)}
              className="border border-primary/40 hover:border-primary hover:bg-primary/10 px-3 py-1 transition-colors"
            >
              random experiment ↻
            </button>
            <Link
              to={`/lab?category=${current.category}`}
              className="border border-primary/40 hover:border-primary hover:bg-primary/10 px-3 py-1 transition-colors"
            >
              all {category ? category.label.toLowerCase() : "experiments"} →
            </Link>
          </div>
        </div>
        <ul className="grid gap-3 sm:grid-cols-3">
          {related.map((e) => {
            const { name, tagline } = split(e.title);
            return (
              <li key={e.path}>
                <Link
                  to={e.path}
                  className="block h-full border border-primary/25 hover:border-primary/70 hover:bg-primary/5 p-3 transition-colors"
                >
                  <span className="block text-sm">{name}</span>
                  {tagline && <span className="block text-xs text-primary/60 mt-1">{tagline}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
