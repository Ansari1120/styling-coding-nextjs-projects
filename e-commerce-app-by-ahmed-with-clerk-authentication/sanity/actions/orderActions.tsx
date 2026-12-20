import React, { useState } from "react";
import { useDocumentOperation } from "sanity";
import type { DocumentActionComponent, DocumentActionProps } from "sanity";

export const MarkAsShippedAction: DocumentActionComponent = (props: DocumentActionProps) => {
  const { patch, publish } = useDocumentOperation(props.id, props.type);
  const [open, setOpen] = useState(false);
  const [tracking, setTracking] = useState("");
  const doc: any = props.draft || props.published;
  if (props.type !== "order") return null;

  return {
    label: "Mark as shipped",
    disabled: !doc || ["shipped", "delivered", "refunded", "cancelled"].includes(doc?.status),
    onHandle: () => setOpen(true),
    dialog: open && {
      type: "dialog",
      header: "Mark order as shipped",
      onClose: () => {
        setOpen(false);
        props.onComplete();
      },
      content: (
        <div style={{ padding: 8 }}>
          <label style={{ display: "block", marginBottom: 6 }}>Tracking number (optional)</label>
          <input
            value={tracking}
            onChange={(e) => setTracking(e.target.value)}
            style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
          />
          <button
            style={{ marginTop: 12, padding: "8px 14px", cursor: "pointer" }}
            onClick={() => {
              patch.execute([{ set: { status: "shipped", ...(tracking ? { trackingNumber: tracking } : {}) } }]);
              publish.execute();
              setOpen(false);
              props.onComplete();
            }}
          >
            Confirm shipped
          </button>
        </div>
      ),
    },
  };
};

export const RefundMarkAction: DocumentActionComponent = (props: DocumentActionProps) => {
  const { patch, publish } = useDocumentOperation(props.id, props.type);
  const doc: any = props.draft || props.published;
  if (props.type !== "order") return null;
  return {
    label: "Refund (mark only)",
    tone: "critical",
    disabled: !doc || doc?.status === "refunded",
    onHandle: () => {
      patch.execute([{ set: { status: "refunded" } }]);
      publish.execute();
      props.onComplete();
    },
  };
};
