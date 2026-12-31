"use client";
import { useState } from "react";
import { useI18n } from "@/lib/client";

export type Field = { name: string; label: string; type?: string; autoComplete?: string; hint?: string; options?: string[]; minLength?: number };

/** Validates like the real form will. There is no server until Phase 2, and it says so instead of faking success. */
export function PreviewForm({ fields, action, children }: { fields: Field[]; action: string; children?: React.ReactNode }) {
  const { t } = useI18n();
  const [checked, setChecked] = useState(false);
  return (
    <form
      method="post"
      onSubmit={(e) => { e.preventDefault(); setChecked(true); }}
      onChange={() => setChecked(false)}
      className="grid gap-4"
    >
      {fields.map(({ name, label, type = "text", options, hint, ...rest }) => (
        <label key={name} className="field">
          {label}
          {options ? (
            <select name={name}>{options.map((o) => <option key={o}>{o}</option>)}</select>
          ) : type === "textarea" ? (
            <textarea name={name} rows={5} required maxLength={2000} />
          ) : (
            <input name={name} type={type} required maxLength={160} {...rest} />
          )}
          {hint && <span className="text-sm font-normal text-soft">{hint}</span>}
        </label>
      ))}
      {children}
      <button className="btn btn-primary justify-self-start">{action}</button>
      <p role="status" className={checked ? "border-l-4 border-saffron bg-sand px-4 py-3" : ""}>
        {checked && t("The form is filled in correctly, but this preview has no server yet. Your details were not sent or saved.", "फारम ठीकसँग भरियो, तर यो पूर्वावलोकनमा सर्भर छैन। तपाईंको विवरण पठाइएको वा सुरक्षित गरिएको छैन।")}
      </p>
    </form>
  );
}
