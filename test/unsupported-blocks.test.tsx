import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NotionRenderer } from "../src/renderer";
import { BlockMapType } from "../src/types";

// Small wire-format fixtures exercise the renderer, including forward-compatible
// block types that are intentionally outside the supported TypeScript union.
const render = (block: object, extraProps: object = {}) => {
  const blockMap = {
    page: {
      value: { id: "page", type: "page", content: ["before", "item", "after"] }
    },
    before: {
      value: { id: "before", type: "text", properties: { title: [["Before"]] } }
    },
    item: block,
    after: {
      value: { id: "after", type: "text", properties: { title: [["After"]] } }
    }
  } as unknown as BlockMapType;
  return renderToStaticMarkup(
    <NotionRenderer blockMap={blockMap} {...extraProps} />
  );
};

describe("unsupported block feedback", () => {
  it("explains a database without collection data and preserves its siblings", () => {
    const html = render({ value: { id: "item", type: "collection_view" } });
    expect(html).toContain('class="notion-error"');
    expect(html).toContain("Database");
    expect(html).toContain("Please remove the Database");
    expect(html).toContain("Before");
    expect(html).toContain("After");
  });

  it("identifies an unsupported checkbox property", () => {
    const html = render({ value: { id: "item", type: "checkbox" } });
    expect(html).toContain('class="notion-error"');
    expect(html).toContain("Checkbox property");
  });

  it("identifies and escapes an unknown block type", () => {
    const html = render({ value: { id: "item", type: "future<script>" } });
    expect(html).toContain("unsupported future&lt;script&gt; block");
    expect(html).not.toContain("<script>");
  });

  it.each(["Yes", "No", undefined])(
    "keeps supported to_do checkboxes (%s)",
    checked => {
      const html = render({
        value: {
          id: "item",
          type: "to_do",
          properties: {
            title: [["Existing task"]],
            ...(checked ? { checked: [[checked]] } : {})
          }
        }
      });
      expect(html).toContain('type="checkbox"');
      expect(html).toContain("Existing task");
      expect(html).not.toContain("notion-error");
      expect(html.includes('checked=""')).toBe(checked === "Yes");
    }
  );

  it("keeps a supported collection table", () => {
    const html = render({
      value: { id: "item", type: "collection_view" },
      collection: {
        title: [["Existing table"]],
        types: [
          {
            type: "table",
            format: {
              table_properties: [
                { property: "title", visible: true, width: 100 }
              ]
            }
          }
        ],
        schema: { title: { name: "Name", type: "title" } },
        data: [{ Name: [["Known row"]] }]
      }
    });
    expect(html).toContain('class="notion-table"');
    expect(html).toContain("Known row");
    expect(html).not.toContain("notion-error");
  });

  it("lets a custom database component replace the fallback", () => {
    const html = render(
      { value: { id: "item", type: "collection_view" } },
      {
        customBlockComponents: {
          collection_view: () => <strong>Custom database</strong>
        }
      }
    );
    expect(html).toContain("<strong>Custom database</strong>");
    expect(html).not.toContain("notion-error");
  });

  it("lets a custom database component delegate to the fallback", () => {
    const html = render(
      { value: { id: "item", type: "collection_view" } },
      {
        customBlockComponents: {
          collection_view: ({
            renderComponent
          }: {
            renderComponent: () => React.ReactNode;
          }) => <section>{renderComponent()}</section>
        }
      }
    );
    expect(html).toContain('<section><div class="notion-error">');
    expect(html).toContain("Database");
  });
});
