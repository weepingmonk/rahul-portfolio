"use client";

import { useState, type FormEvent } from "react";
import {
  validateContact,
  type ContactErrors,
  type ContactField,
} from "@/lib/leads";

const contactFields: {
  name: ContactField;
  type: string;
  label: string;
  autoComplete: string;
  required: boolean;
}[] = [
  { name: "name", type: "text", label: "Your Name", autoComplete: "name", required: true },
  { name: "email", type: "email", label: "Email Address", autoComplete: "email", required: true },
  { name: "phone", type: "tel", label: "Phone Number (optional)", autoComplete: "tel", required: false },
];

export default function LeadQualification() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    business: "",
    adSpend: "",
    goals: "",
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const { errors: contactErrors } = validateContact(formData);
    setErrors(contactErrors);
    if (Object.keys(contactErrors).length > 0) return;

    setLoading(true);
    setResult("");

    try {
      const response = await fetch("/api/qualify", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.errors) {
        setErrors(data.errors);
      } else {
        setResult(data.result);
      }
    } catch (error) {
      console.error(error);
      setResult("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="ai-audit"
      className="rounded-3xl border border-white/10 bg-zinc-900 p-8">
      <h2 className="text-2xl font-bold text-white mb-6">
        AI Growth Audit
      </h2>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">

        {contactFields.map((field) => (
          <div key={field.name}>
            <input
              type={field.type}
              name={field.name}
              placeholder={field.label}
              aria-label={field.label}
              autoComplete={field.autoComplete}
              required={field.required}
              aria-invalid={Boolean(errors[field.name])}
              aria-describedby={
                errors[field.name] ? `audit-${field.name}-error` : undefined
              }
              className="w-full rounded-xl bg-white/5 p-4 text-white"
              onChange={(e) =>
                setFormData({
                  ...formData,
                  [field.name]: e.target.value,
                })
              }
            />
            {errors[field.name] && (
              <p
                id={`audit-${field.name}-error`}
                role="alert"
                className="mt-2 text-sm text-red-400"
              >
                {errors[field.name]}
              </p>
            )}
          </div>
        ))}

        <input
          type="text"
          placeholder="Business Type"
          className="w-full rounded-xl bg-white/5 p-4 text-white"
          onChange={(e) =>
            setFormData({
              ...formData,
              business: e.target.value,
            })
          }
        />

        <input
          type="text"
          placeholder="Monthly Ad Spend"
          className="w-full rounded-xl bg-white/5 p-4 text-white"
          onChange={(e) =>
            setFormData({
              ...formData,
              adSpend: e.target.value,
            })
          }
        />

        <textarea
          placeholder="What are your growth goals?"
          className="w-full rounded-xl bg-white/5 p-4 text-white"
          rows={5}
          onChange={(e) =>
            setFormData({
              ...formData,
              goals: e.target.value,
            })
          }
        />

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-orange-500 px-6 py-4 text-white disabled:opacity-60"
        >
          {loading ? "Analyzing..." : "Get AI Audit"}
        </button>

        {result && (
          <div className="rounded-2xl bg-white/5 p-5 text-slate-300 whitespace-pre-wrap">
            {result}
          </div>
        )}
      </form>
      </section>
  );
}