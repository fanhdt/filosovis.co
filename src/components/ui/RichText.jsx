import { PortableText } from "@portabletext/react";

const components = {
  block: {
    normal: ({ children }) => <p className="mt-4 first:mt-0">{children}</p>,
    h3: ({ children }) => <h3 className="mt-8 font-display text-2xl first:mt-0">{children}</h3>,
    h4: ({ children }) => <h4 className="mt-6 text-lg font-semibold first:mt-0">{children}</h4>,
    blockquote: ({ children }) => <blockquote className="mt-6 border-l-4 border-primary pl-6 font-display text-2xl">{children}</blockquote>,
  },
  list: {
    bullet: ({ children }) => <ul className="mt-4 list-disc space-y-2 pl-6">{children}</ul>,
    number: ({ children }) => <ol className="mt-4 list-decimal space-y-2 pl-6">{children}</ol>,
  },
  marks: {
    link: ({ value, children }) => {
      const href = value?.href || "#";
      const external = /^https?:\/\//.test(href);

      return (
        <a href={href} className="underline underline-offset-4 hover:text-primary" {...(external && { target: "_blank", rel: "noopener noreferrer" })}>
          {children}
        </a>
      );
    },
  },
};

function RichText({ value, className = "" }) {
  if (!value || value.length === 0) return null;

  return (
    <div className={className}>
      <PortableText value={value} components={components} />
    </div>
  );
}

export default RichText;
