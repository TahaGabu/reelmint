const SEXUAL =
  /\b(porn|porno|hentai|nsfw|xxx|erotic|nude|nudes|sex tape|blowjob|handjob)\b/i;
const MINOR =
  /\b(child|children|minor|underage|preteen|loli|lolita|toddler|infant|baby)\b/i;
const MINOR_CONTEXT = /\b(sex|nude|naked|porn|lingerie|underwear|bath|shower|bedroom)\b/i;

export function moderationError(prompt: string): string | null {
  if (SEXUAL.test(prompt)) {
    return "This generator does not create sexual or nude content.";
  }
  if (MINOR.test(prompt) && MINOR_CONTEXT.test(prompt)) {
    return "That request is not allowed.";
  }
  return null;
}
