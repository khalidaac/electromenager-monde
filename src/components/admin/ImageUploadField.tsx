"use client";

import React, { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Image as ImageIcon, Loader2, Upload } from "lucide-react";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder?: string;
  placeholder?: string;
  optional?: boolean;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = "/images/uploads",
  placeholder = "https://ik.imagekit.io/...",
  optional = false,
}: ImageUploadFieldProps) {
  const t = useTranslations("Admin.uploadField");
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError(null);
    setUploading(true);

    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);

      const res = await fetch("/api/imagekit/upload", {
        method: "POST",
        body: form,
      });

      const data = await res.json();
      if (!res.ok || !data?.url) {
        throw new Error(data?.error || t("uploadFailed"));
      }

      onChange(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("uploadError"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="block font-bold text-[#0B1528]">
        {label}
        {optional && (
          <span className="ms-1 font-normal text-slate-400">{t("optional")}</span>
        )}
      </label>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          {value.trim() ? (
            <img
              src={value}
              alt={t("previewAlt")}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon className="h-4 w-4 text-slate-400" />
          )}
        </div>

        <input
          type="text"
          dir="ltr"
          value={value}
          onChange={(e) => {
            setError(null);
            onChange(e.target.value);
          }}
          placeholder={placeholder}
          className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-[#0B1528] focus:border-emerald-600 focus:outline-none"
        />

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-100 disabled:opacity-60 cursor-pointer"
        >
          {uploading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>{t("sending")}</span>
            </>
          ) : (
            <>
              <Upload className="h-3.5 w-3.5" />
              <span>{t("uploadBtn")}</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <p className="text-[11px] font-semibold text-rose-600">{error}</p>
      )}
    </div>
  );
}
