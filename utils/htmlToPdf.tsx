import React from "react";
import { Text, View } from "@react-pdf/renderer";

/**
 * Clean HTML (VERY IMPORTANT)
 */
 export function cleanHtml(html: string) {
  return html
    .replace(/\n/g, "")
    .replace(/<p><br><\/p>/gi, "")
    .replace(/<p>\s*<\/p>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/&nbsp;/gi, " ")
    .trim();
}

/**
 * MAIN RENDER FUNCTION
 */
export function renderHtmlToPdf(html: string, baseStyle: any = {}) {
  if (!html) return null;

  const cleaned = cleanHtml(html);

  const blocks = cleaned
    .split(/<\/(p|ol)>/i)
    .map((b) => b.trim())
    .filter((b) => b && b !== "p" && b !== "ol");

  const nodes: React.ReactNode[] = [];
  let listIndex = 1;

  blocks.forEach((block, i) => {
    // ORDERED LIST
    if (/^<ol/i.test(block)) {
      const items = block
        .replace(/^<ol[^>]*>/i, "")
        .split(/<\/li>/i)
        .map((li) =>
          li
            .replace(/<li[^>]*>/i, "")
            .replace(/<[^>]+>/g, "")
            .trim()
        )
        .filter(Boolean);

      items.forEach((li) => {
        nodes.push(
          <View
            key={`li-${i}-${listIndex}`}
            style={{ flexDirection: "row", marginBottom: 2 }}
          >
            <Text style={{ width: 12 }}>{listIndex}.</Text>
            <Text style={[baseStyle, { flex: 1 }]}>
              {inline(li)}
            </Text>
          </View>
        );
        listIndex++;
      });

      listIndex = 1;
      return;
    }

    // PARAGRAPH
    const text = block
      .replace(/^<p[^>]*>/i, "")
      .replace(/<[^>]+>/g, "")
      .trim();

    if (!text) return;

    nodes.push(
      <Text key={`p-${i}`} style={[baseStyle, { marginBottom: 4 }]}>
        {inline(text)}
      </Text>
    );
  });

  return <View>{nodes}</View>;
}

/**
 * INLINE PARSER (handles <strong>)
 */
function inline(str: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];

  let remaining = str;

  while (remaining.length) {
    const strongMatch = remaining.match(/<strong>(.*?)<\/strong>/i);

    if (strongMatch) {
      const [full, content] = strongMatch;
      const index = remaining.indexOf(full);

      if (index > 0) {
        parts.push(remaining.slice(0, index));
      }

      parts.push(
        <Text key={Math.random()} style={{ fontWeight: "bold" }}>
          {content}
        </Text>
      );

      remaining = remaining.slice(index + full.length);
    } else {
      parts.push(remaining);
      break;
    }
  }

  return parts;
}