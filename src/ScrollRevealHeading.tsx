import React, { Children, isValidElement, ReactNode } from "react";
export default function ScrollRevealHeading({
  children,
}: {
  children: ReactNode;
}) {
  const lines: ReactNode[][] = [[]];
  for (const child of Children.toArray(children)) {
    if (isValidElement(child) && child.type === "br") lines.push([]);
    else lines[lines.length - 1].push(child);
  }
  return (
    <h2>
      {lines.map((line, i) => (
        <React.Fragment key={i}>
          {i > 0 ? " " : null}
          <span className="reveal-line">
            <span
              className="reveal-line-inner"
              style={{ transitionDelay: i * 150 + "ms" }}
            >
              {line}
            </span>
          </span>
        </React.Fragment>
      ))}
    </h2>
  );
}
