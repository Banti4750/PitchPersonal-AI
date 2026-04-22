"use client";

import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

export interface ProspectFormValue {
  name: string;
  title: string;
  company: string;
  industry: string;
  headline: string;
  about: string;
  recent_post: string;
  company_news: string;
}

export const EMPTY_PROSPECT: ProspectFormValue = {
  name: "",
  title: "",
  company: "",
  industry: "",
  headline: "",
  about: "",
  recent_post: "",
  company_news: "",
};

export function ProspectForm({
  value,
  onChange,
}: {
  value: ProspectFormValue;
  onChange: (v: ProspectFormValue) => void;
}) {
  const set = <K extends keyof ProspectFormValue>(k: K, v: ProspectFormValue[K]) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Name">
        <Input value={value.name} onChange={(e) => set("name", e.target.value)} />
      </Field>
      <Field label="Title">
        <Input value={value.title} onChange={(e) => set("title", e.target.value)} />
      </Field>
      <Field label="Company">
        <Input value={value.company} onChange={(e) => set("company", e.target.value)} />
      </Field>
      <Field label="Industry">
        <Input value={value.industry} onChange={(e) => set("industry", e.target.value)} />
      </Field>
      <Field label="LinkedIn headline" className="sm:col-span-2">
        <Input value={value.headline} onChange={(e) => set("headline", e.target.value)} />
      </Field>
      <Field label="About" className="sm:col-span-2">
        <Textarea
          rows={3}
          value={value.about}
          onChange={(e) => set("about", e.target.value)}
        />
      </Field>
      <Field label="Recent LinkedIn post" className="sm:col-span-2">
        <Textarea
          rows={3}
          value={value.recent_post}
          onChange={(e) => set("recent_post", e.target.value)}
        />
      </Field>
      <Field label="Company news" className="sm:col-span-2">
        <Textarea
          rows={2}
          value={value.company_news}
          onChange={(e) => set("company_news", e.target.value)}
        />
      </Field>
    </div>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-2 ${className ?? ""}`}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}
