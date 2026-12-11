import { getBookingByCode, getSettings } from "@/lib/data";
import { invoiceFileName } from "@/lib/invoice";
import { renderInvoicePdf } from "@/lib/invoice-pdf";

/** GET /invoice/[code]/pdf → unduh invoice sebagai file PDF. */
export async function GET(_req: Request, ctx: RouteContext<"/invoice/[code]/pdf">) {
  const { code } = await ctx.params;
  const [b, s] = await Promise.all([getBookingByCode(code), getSettings()]);
  if (!b) return new Response("Invoice tidak ditemukan", { status: 404 });

  const pdf = await renderInvoicePdf(b, s);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${invoiceFileName(b.invoiceNumber)}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
