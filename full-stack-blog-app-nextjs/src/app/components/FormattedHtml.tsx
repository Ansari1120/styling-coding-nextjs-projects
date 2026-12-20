import React from "react";

interface FormattedHTMLProps {
  content: string;
  /** "article" = full typography, "snippet" = flattened plain text for cards/tables */
  variant?: "article" | "snippet";
}

const FormattedHTML: React.FC<FormattedHTMLProps> = ({
  content,
  variant = "article",
}) => {
  return (
    <div
      className={variant === "snippet" ? "prose-snippet" : "prose-blog"}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
};

export default FormattedHTML;
