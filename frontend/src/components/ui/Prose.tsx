/**
 * Renders trusted, server-sanitised HTML from the API (article / research / project bodies).
 * Typography lives in globals.css under `.prose-village`.
 */
export function Prose({ html, className = "", id }: { html: string; className?: string; id?: string }) {
  return <div id={id} className={`prose-village ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
