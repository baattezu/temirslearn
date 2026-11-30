// Исходники проектов из /code — как текст. Модуль грузится только страницами набора.

const RAW = import.meta.glob<string>(
  [
    "../../../code/**/*.{cpp,hpp,h,c,java,kt,go,py,ts,rs,toml,json,xml,properties,mod}",
    "../../../code/**/CMakeLists.txt",
    "../../../code/**/Makefile",
  ],
  { query: "?raw", import: "default", eager: true },
);

export function source(projectId: string, path: string): string {
  const raw = RAW[`../../../code/${projectId}/${path}`];
  if (raw === undefined) return `// нет файла ${path}`;
  return raw.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "").replace(/\s+$/, "");
}

/** Режем файл на куски по пустым строкам: ~16 строк, не больше ~40. */
export function chunks(text: string, target = 16, hardMax = 40): string[] {
  const out: string[] = [];
  let cur: string[] = [];
  const flush = () => {
    while (cur.length && !cur[cur.length - 1].trim()) cur.pop();
    while (cur.length && !cur[0].trim()) cur.shift();
    if (cur.length) out.push(cur.join("\n"));
    cur = [];
  };
  for (const line of text.split("\n")) {
    if (!line.trim() && cur.length >= target) {
      flush();
      continue;
    }
    cur.push(line);
    if (cur.length >= hardMax) flush();
  }
  flush();
  // хвост из пары строк приклеиваем к предыдущему куску
  if (out.length > 1 && out[out.length - 1].split("\n").length < 4) {
    const tail = out.pop()!;
    out[out.length - 1] += "\n\n" + tail;
  }
  return out;
}

export const lineCount = (text: string) => text.split("\n").length;
