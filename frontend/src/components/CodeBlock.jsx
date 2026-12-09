const TOKEN_REGEX =
  /(\/\/[^\n]*|#[^\n]*)|("(?:\\.|[^"\\])*"\s*:)|("(?:\\.|[^"\\])*")|\b(const|let|var|await|async|return|if|else|function|export|import|from|curl|POST|GET)\b|\b(true|false|null|\d+)\b/g;

const THEME_PALETTES = {
  dark: {
    base: "text-zinc-300",
    comment: "text-zinc-500 italic",
    key: "text-sky-200/80",
    str: "text-emerald-300/85",
    keyword: "text-stone-100 font-medium",
    literal: "text-amber-200/85",
  },
  slate: {
    base: "text-slate-200",
    comment: "text-slate-400 italic",
    key: "text-cyan-200",
    str: "text-teal-200",
    keyword: "text-white font-medium",
    literal: "text-amber-200",
  },
  light: {
    base: "text-zinc-800",
    comment: "text-zinc-500 italic",
    key: "text-sky-700 font-medium",
    str: "text-emerald-700",
    keyword: "text-zinc-950 font-semibold",
    literal: "text-amber-700",
  },
};

function highlightLine(line, palette) {
  const parts = [];
  let lastIndex = 0;

  for (const match of line.matchAll(TOKEN_REGEX)) {
    const index = match.index ?? 0;
    if (index > lastIndex) {
      parts.push(
        <span key={`t-${lastIndex}`} className={palette.base}>
          {line.slice(lastIndex, index)}
        </span>
      );
    }

    const [full, comment, jsonKey, str, keyword, literal] = match;
    let cls = palette.base;

    if (comment) cls = palette.comment;
    else if (jsonKey) cls = palette.key;
    else if (str) cls = palette.str;
    else if (keyword) cls = palette.keyword;
    else if (literal) cls = palette.literal;

    parts.push(
      <span key={`m-${index}`} className={cls}>
        {full}
      </span>
    );
    lastIndex = index + full.length;
  }

  if (lastIndex < line.length) {
    parts.push(
      <span key={`e-${lastIndex}`} className={palette.base}>
        {line.slice(lastIndex)}
      </span>
    );
  }

  return parts.length ? parts : " ";
}

export default function CodeBlock({
  code,
  theme = "dark",
  className = "text-[11.5px] leading-relaxed",
}) {
  const lines = code.split("\n");
  const palette = THEME_PALETTES[theme] || THEME_PALETTES.dark;

  return (
    <pre className={`overflow-x-auto font-mono ${className}`}>
      <code>
        {lines.map((line, i) => (
          <div key={i}>{highlightLine(line, palette)}</div>
        ))}
      </code>
    </pre>
  );
}
