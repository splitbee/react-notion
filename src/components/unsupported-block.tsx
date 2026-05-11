import * as React from "react";

interface UnsupportedBlockProps {
  blockType?: string;
  blockId?: string;
}

const unsupportedBlockLabels: { [blockType: string]: string } = {
  checkbox: "Checkbox",
  collection_view: "Database",
  collection_view_page: "Database",
  database: "Database",
  equation: "Equation",
  synced_block: "Synced Block",
  table_of_contents: "Table of Contents"
};

export const getUnsupportedBlockMessage = (blockType?: string) => {
  const label =
    unsupportedBlockLabels[blockType || ""] || blockType || "Unsupported";
  const article = /^[aeiou]/i.test(label) ? "an" : "a";

  return `This Notion document includes ${article} ${label} block which react-notion cannot render. Please remove it to render this page.`;
};

const UnsupportedBlock: React.FC<UnsupportedBlockProps> = ({
  blockType,
  blockId
}) => (
  <div className="notion-unsupported-block" role="alert">
    <div className="notion-unsupported-block-icon" aria-hidden="true">
      !
    </div>
    <div>
      <div className="notion-unsupported-block-title">
        Unsupported Notion block
      </div>
      <div>{getUnsupportedBlockMessage(blockType)}</div>
      {blockId && (
        <div className="notion-unsupported-block-id">Block ID: {blockId}</div>
      )}
    </div>
  </div>
);

export default UnsupportedBlock;
