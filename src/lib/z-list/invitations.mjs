// Public goals are written as imperatives. Keep the first sentence intact,
// including place names and abbreviations, and skip personal or lengthy prompts.
function invitation(description) {
  const action = description.split(/(?<!\bSt)[.!] (?=[A-Z])/).shift().replace(/[.!]$/, '');
  if (!action || /\b(I|my|myself|invited guest)\b/i.test(action)) return null;

  const phrase = action[0].toLowerCase() + action.slice(1);
  let text = `Shall we ${phrase}?`;
  if (phrase.startsWith('have ')) text = `Anyone for ${phrase.slice(5)}?`;
  if (phrase.startsWith('dance a ')) text = `Anyone for ${phrase.slice(6)}?`;
  if (/^(watch|see|catch|explore|walk|ride) /.test(phrase)) text = `Want to ${phrase} with me?`;

  return text.length <= 78 ? text : null;
}

export function footerInvitations(collections, base = '/') {
  const path = base.replace(/\/$/, '') + '/z-list/';
  const choices = [];
  for (const collection of collections) {
    if (!collection.sharedOutings) continue;
    for (const goal of collection.goals) {
      if (goal.type !== 'singular' || !['Open', 'In progress'].includes(goal.status)) continue;
      const text = invitation(goal.description);
      if (text) choices.push({ text, href: path + '#' + goal.id });
    }
  }
  return choices;
}
