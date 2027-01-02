/** 読みやすいように、文の切れ目で改行する。短い文は一行にまとめる。「」の中では切らない */
export function wrap(text: string, width = 18): string {
  const sentences: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '「') depth++;
    else if (c === '」') depth--;
    else if (!depth && '。？！?!'.includes(c) && !'。？！?!」'.includes(text[i + 1] ?? '')) {
      sentences.push(text.slice(start, i + 1).trim());
      start = i + 1;
    }
  }
  if (start < text.length) sentences.push(text.slice(start).trim());
  const lines: string[] = [];
  for (const s of sentences) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + s.length <= width) lines[lines.length - 1] = last + s;
    else lines.push(s);
  }
  return lines.join('\n');
}
