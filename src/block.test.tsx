import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NotionRenderer } from "./renderer";

test("renders a clear message for unsupported block types", () => {
  const blockMap = {
    unsupported: {
      role: "reader",
      value: {
        id: "unsupported",
        version: 1,
        type: "database",
        created_time: 0,
        last_edited_time: 0,
        parent_id: "",
        parent_table: "block",
        alive: true,
        created_by_table: "notion_user",
        created_by_id: "",
        last_edited_by_table: "notion_user",
        last_edited_by_id: ""
      }
    }
  } as any;

  const html = renderToStaticMarkup(<NotionRenderer blockMap={blockMap} />);

  expect(html).toContain("Unsupported Notion block type: database");
  expect(html).toContain("notion-unsupported-block");
});
