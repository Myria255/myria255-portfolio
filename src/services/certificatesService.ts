import { requireSupabase, supabase } from "../lib/supabase";
import {
  sanitizeFileName,
  type CertificateFileType,
  type CertificateInput,
  type CertificateRecord
} from "../types/cms";

const BUCKET = "certificates";

export async function fetchCertificates(includeUnpublished = false): Promise<CertificateRecord[]> {
  if (!supabase) return [];
  let query = supabase
    .from("certificates")
    .select("*")
    .order("issue_date", { ascending: false })
    .order("display_order", { ascending: true });

  if (!includeUnpublished) {
    query = query.eq("is_published", true);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as CertificateRecord[];
}

export async function uploadCertificateFile(file: File): Promise<{
  file_path: string;
  file_url: string;
  file_type: CertificateFileType;
}> {
  const client = requireSupabase();
  const fileType: CertificateFileType = file.type === "application/pdf" ? "pdf" : "image";
  const path = `docs/${sanitizeFileName(file.name)}`;

  const { error: uploadError } = await client.storage.from(BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type
  });
  if (uploadError) throw uploadError;

  const { data: urlData } = client.storage.from(BUCKET).getPublicUrl(path);
  return { file_path: path, file_url: urlData.publicUrl, file_type: fileType };
}

export async function removeCertificateFile(filePath: string | null): Promise<void> {
  if (!filePath) return;
  const client = requireSupabase();
  await client.storage.from(BUCKET).remove([filePath]);
}

export async function createCertificate(input: CertificateInput): Promise<CertificateRecord> {
  const client = requireSupabase();
  const { data, error } = await client.from("certificates").insert(input).select().single();
  if (error) throw error;
  return data as CertificateRecord;
}

export async function updateCertificate(id: string, patch: Partial<CertificateInput>): Promise<CertificateRecord> {
  const client = requireSupabase();
  const { data, error } = await client.from("certificates").update(patch).eq("id", id).select().single();
  if (error) throw error;
  return data as CertificateRecord;
}

export async function deleteCertificate(cert: CertificateRecord): Promise<void> {
  const client = requireSupabase();
  if (cert.file_path) {
    await removeCertificateFile(cert.file_path);
  }
  const { error } = await client.from("certificates").delete().eq("id", cert.id);
  if (error) throw error;
}
