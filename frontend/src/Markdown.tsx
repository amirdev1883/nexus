import Markdown from "react-markdown";
import gfm from "remark-gfm";
export function Rich({ text }: { text: string }) {
  return (
    <article className="markdown">
      <Markdown
        remarkPlugins={[gfm]}
        skipHtml
        components={{
          img: ({ alt }) => <span>{alt}</span>,
          a: ({ href, children }) =>
            href?.startsWith("https://") ? (
              <a href={href} target="_blank" rel="noreferrer">
                {children}
              </a>
            ) : (
              <span>{children}</span>
            ),
        }}
      >
        {text}
      </Markdown>
    </article>
  );
}
