import { Marked, type Token, type Tokens } from 'marked';

const markdown = new Marked();

interface Section {
  title: string;
  body: Token[];
}

// Pass the original link-reference map into each independently rendered fragment.
export function renderFragment(body: Token[], document: TokensList) {
  return markdown.parser(Object.assign([...body], { links: document.links }));
}

type TokensList = ReturnType<typeof markdown.lexer>;

export function readMarkdown(source: string) {
  return markdown.lexer(source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trimStart());
}

export function splitSections(tokens: Token[], depth: number) {
  const intro: Token[] = [];
  const sections: Section[] = [];
  let body = intro;

  for (const token of tokens) {
    if (token.type === 'heading' && (token as Tokens.Heading).depth === depth) {
      body = [];
      sections.push({ title: (token as Tokens.Heading).text, body });
    } else {
      body.push(token);
    }
  }

  return { intro, sections };
}
