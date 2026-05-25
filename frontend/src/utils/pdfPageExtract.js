import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const SCALE = 1.8;

const canvasToBlob = (canvas) =>
  new Promise((resolve) => canvas.toBlob(resolve, "image/png", 0.92));

/** Extract each PDF page as a PNG File. */
export async function extractPdfPages(pdfFile, onProgress) {
  const arrayBuffer = await pdfFile.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pageCount = pdf.numPages;
  const files = [];

  for (let i = 1; i <= pageCount; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: SCALE });
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: ctx, viewport }).promise;

    const blob = await canvasToBlob(canvas);
    files.push(
      new File(
        [blob],
        `${pdfFile.name.replace(".pdf", "")}-page-${i}.png`,
        { type: "image/png" }
      )
    );

    onProgress?.({ done: i, total: pageCount });
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  return files;
}
