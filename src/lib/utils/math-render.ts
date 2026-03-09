// KaTeX rendering utilities for math content

/**
 * Check if a string contains LaTeX math expressions
 */
export function containsLatex(text: string): boolean {
  return /\$\$[\s\S]+?\$\$|\$[^$]+?\$|\\[[(][\s\S]+?\\[\])]/.test(text);
}

/**
 * Extract LaTeX expressions from markdown text
 */
export function extractLatexExpressions(text: string): string[] {
  const patterns = [
    /\$\$([\s\S]+?)\$\$/g,    // Display math: $$...$$
    /\$([^$]+?)\$/g,           // Inline math: $...$
    /\\\[([\s\S]+?)\\\]/g,    // Display math: \[...\]
    /\\\(([\s\S]+?)\\\)/g,    // Inline math: \(...\)
  ];

  const expressions: string[] = [];
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      expressions.push(match[1]);
    }
  }
  return expressions;
}

/**
 * Sanitize user math input to prevent injection
 */
export function sanitizeMathInput(input: string): string {
  // Remove potentially dangerous LaTeX commands
  const dangerous = ['\\input', '\\include', '\\write', '\\read', '\\openout', '\\closeout'];
  let sanitized = input;
  for (const cmd of dangerous) {
    sanitized = sanitized.replace(new RegExp(cmd.replace(/\\/g, '\\\\'), 'g'), '');
  }
  return sanitized;
}
