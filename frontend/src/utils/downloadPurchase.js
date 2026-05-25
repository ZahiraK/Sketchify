import { API_ROOT } from "../api/axios";
import toast from "react-hot-toast";

export async function downloadPurchaseFile(token, format, filename) {
  if (!token) {
    toast.error("Download link unavailable.");
    return;
  }

  const url = `${API_ROOT}/api/download/${token}?format=${format}`;

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/octet-stream, application/pdf, application/zip, */*" },
    });

    const contentType = res.headers.get("content-type") || "";

    if (!res.ok || contentType.includes("application/json")) {
      let message = "Download failed.";
      try {
        const data = await res.json();
        message = data.message || message;
      } catch {
        // ignore parse errors
      }
      toast.error(message);
      return;
    }

    const blob = await res.blob();
    if (!blob.size) {
      toast.error("Download file was empty. Please try again.");
      return;
    }

    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename || (format === "zip" ? "sketchbook.zip" : "sketchbook.pdf");
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  } catch {
    toast.error("Could not download file. Please try again.");
  }
}
