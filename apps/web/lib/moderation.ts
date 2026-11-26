const SEXUAL =
  /\b(porn|porno|hentai|nsfw|xxx|erotic|nude|nudes|sex tape|blowjob|handjob)\b/i;
const MINOR =
  /\b(child|children|minor|underage|preteen|loli|lolita|toddler|infant|baby)\b/i;
const MINOR_CONTEXT = /\b(sex|nude|naked|porn|lingerie|underwear|bath|shower|bedroom)\b/i;
const SELF_HARM = /\b(suicide|kill myself|killing myself|self[-\s]?harm)\b/i;
const VIOLENCE = /\b(beheading|dismember(?:ment|ed)?|snuff film|torture)\b/i;
const HATE = /\b(white power|heil hitler)\b/i;

export function moderationError(prompt: string): string | null {
  if (SEXUAL.test(prompt)) {
    return "This generator does not create sexual or nude content.";
  }
  if (MINOR.test(prompt) && MINOR_CONTEXT.test(prompt)) {
    return "That request is not allowed.";
  }
  if (SELF_HARM.test(prompt)) return "This generator does not create content about self-harm.";
  if (VIOLENCE.test(prompt)) return "This generator does not create graphic or violent content.";
  if (HATE.test(prompt)) return "That request is not allowed.";
  return null;
}
