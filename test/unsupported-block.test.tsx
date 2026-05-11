import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NotionRenderer } from "../src/renderer";
import { BlockMapType } from "../src/types";

const baseValue = (id: string, type: string, parentId = "page") => ({
  id,
  version: 1,
  type,
  parent_id: parentId,
  parent_table: "block",
  alive: true,
  created_time: 1,
  last_edited_time: 1,
  created_by_table: "notion_user",
  created_by_id: "user",
  last_edited_by_table: "notion_user",
  last_edited_by_id: "user"
});

const blockMapWith = (child: any): BlockMapType =>
  ({
    page: {
      role: "reader",
      value: {
        ...baseValue("page", "page", "root"),
        properties: { title: [["Root"]] },
        format: {},
        permissions: [],
        content: [child.value.id]
      }
    },
    [child.value.id]: child
  } as any);

describe("unsupported block rendering", () => {
  beforeEach(() => {
    jest.spyOn(console, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    (console.warn as jest.Mock).mockRestore();
  });

  it("renders a helpful error for unsupported database blocks", () => {
    const html = renderToStaticMarkup(
      <NotionRenderer
        blockMap={blockMapWith({
          role: "reader",
          value: baseValue("database", "collection_view")
        })}
      />
    );

    expect(html).toContain("Unsupported Notion block");
    expect(html).toContain(
      "This Notion document includes a Database block which react-notion cannot render."
    );
    expect(html).toContain("Block ID: database");
  });

  it("can hide unsupported block errors for backwards compatibility", () => {
    const html = renderToStaticMarkup(
      <NotionRenderer
        showUnsupportedBlockErrors={false}
        blockMap={blockMapWith({
          role: "reader",
          value: baseValue("checkbox", "checkbox")
        })}
      />
    );

    expect(html).not.toContain("Unsupported Notion block");
    expect(html).not.toContain("Checkbox block");
  });

  it("allows unsupported block rendering to be customized", () => {
    const html = renderToStaticMarkup(
      <NotionRenderer
        renderUnsupportedBlock={block => (
          <span className="custom-error">{block.value.id}</span>
        )}
        blockMap={blockMapWith({
          role: "reader",
          value: baseValue("toc", "table_of_contents")
        })}
      />
    );

    expect(html).toContain("custom-error");
    expect(html).toContain("toc");
    expect(html).not.toContain("Unsupported Notion block");
  });

  it("still renders collection views when collection data is present", () => {
    const html = renderToStaticMarkup(
      <NotionRenderer
        blockMap={blockMapWith({
          role: "reader",
          value: baseValue("collection", "collection_view"),
          collection: {
            title: [["Tasks"]],
            types: [
              {
                type: "table",
                format: {
                  table_wrap: false,
                  table_properties: [
                    { visible: true, property: "name", width: 120 }
                  ]
                }
              }
            ],
            data: [{ Name: [["Ship it"]] }],
            schema: { name: { name: "Name", type: "title" } }
          }
        })}
      />
    );

    expect(html).toContain("Tasks");
    expect(html).toContain("Ship it");
    expect(html).not.toContain("Unsupported Notion block");
  });
});
