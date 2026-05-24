import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NotionRenderer } from "./renderer";
import { BlockMapType } from "./types";

const createBlockMap = (type: string): BlockMapType =>
  (({
    root: {
      role: "reader",
      value: {
        id: "root",
        version: 1,
        type,
        created_time: 0,
        last_edited_time: 0,
        parent_id: "",
        parent_table: "space",
        alive: true,
        created_by_table: "notion_user",
        created_by_id: "user",
        last_edited_by_table: "notion_user",
        last_edited_by_id: "user"
      }
    }
  } as unknown) as BlockMapType);

describe("unsupported Notion blocks", () => {
  it("renders a visible error for unsupported block types", () => {
    const html = renderToStaticMarkup(
      <NotionRenderer blockMap={createBlockMap("collection_view_page")} />
    );

    expect(html).toContain("Unsupported Notion block: collection_view_page");
  });

  it("allows unsupported block rendering to be customized", () => {
    const html = renderToStaticMarkup(
      <NotionRenderer
        blockMap={createBlockMap("unsupported_checkbox")}
        renderUnsupportedBlock={blockType => (
          <p>Custom unsupported block: {blockType}</p>
        )}
      />
    );

    expect(html).toContain("Custom unsupported block: unsupported_checkbox");
  });

  it("can keep the previous silent placeholder behavior", () => {
    const html = renderToStaticMarkup(
      <NotionRenderer
        blockMap={createBlockMap("collection_view_page")}
        showUnsupportedBlockError={false}
      />
    );

    expect(html).not.toContain("Unsupported Notion block");
  });
});
