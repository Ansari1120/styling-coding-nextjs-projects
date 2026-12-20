import { useState } from "react";
import { useDocumentOperation } from "sanity";
import type { DocumentActionComponent, DocumentActionProps } from "sanity";

export const GenerateDescriptionAction: DocumentActionComponent = (props: DocumentActionProps) => {
  const { patch } = useDocumentOperation(props.id, props.type);
  const [busy, setBusy] = useState(false);
  const doc: any = props.draft || props.published;
  if (props.type !== "product") return null;
  return {
    label: busy ? "Generating…" : "AI: generate description",
    disabled: busy || !doc?.name,
    onHandle: async () => {
      setBusy(true);
      try {
        const res = await fetch("/api/ai/describe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: doc.name, type: doc.type }),
        });
        const data = await res.json();
        if (data.description) patch.execute([{ set: { description: data.description } }]);
        else alert(data.error || "Could not generate");
      } finally {
        setBusy(false);
        props.onComplete();
      }
    },
  };
};
