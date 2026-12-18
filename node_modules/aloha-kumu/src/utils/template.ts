/**
 * Template rendering utility that cleans whitespace between tags
 * First cleans whitespace, then replaces EJS variables for clean HTML output
 */
export function renderTemplate(
  template: string,
   
  data: Record<string, any> = {}
): string {
  let output = template;

  // First, clean up ALL whitespace including indentation and newlines
  output = output
    // Remove whitespace between closing and opening tags
    .replace(/>\s+</g, '><')
    // Remove ALL leading whitespace from lines
    .replace(/^\s+/gm, '')
    // Remove ALL trailing whitespace from lines
    .replace(/\s+$/gm, '')
    // Remove ALL newlines and replace with single spaces
    .replace(/\s*\n\s*/g, ' ')
    // Remove multiple consecutive spaces
    .replace(/\s+/g, ' ')
    // Trim the entire output
    .trim();

  // Then, replace EJS-style variables: <%= key %>
  output = output.replace(
    /<%=\s*([A-Za-z0-9_]+)\s*%>/g,
    (_match, key: string) => {
      const value = data[key];
      return value !== undefined && value !== null ? String(value) : _match;
    }
  );

  return output;
}
