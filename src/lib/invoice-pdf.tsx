import "server-only";
import path from "node:path";
import { Document, Font, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { Settings } from "@/db/schema";
import type { BookingWithTotals } from "./data";
import { fmtDateFull, rupiah, todayWIB } from "./format";
import { invoiceLines, invoiceStamp, methodLabel, type StampTone } from "./invoice";

/*
 * Versi PDF dari halaman /invoice/[code]. Tata letaknya meniru halaman HTML;
 * kalau desain invoice diubah, sesuaikan juga di sini.
 * Font dari public/fonts (Fontsource, lisensi OFL) supaya sama dengan situs.
 */

const fontDir = path.join(process.cwd(), "public", "fonts");
Font.register({ family: "Fraunces", src: path.join(fontDir, "fraunces-latin-400-normal.ttf") });
Font.register({
  family: "Geist",
  fonts: [
    { src: path.join(fontDir, "geist-latin-400-normal.ttf"), fontWeight: 400 },
    { src: path.join(fontDir, "geist-latin-500-normal.ttf"), fontWeight: 500 },
    { src: path.join(fontDir, "geist-latin-600-normal.ttf"), fontWeight: 600 },
  ],
});
Font.register({ family: "GeistMono", src: path.join(fontDir, "geist-mono-latin-400-normal.ttf") });
// Jangan memenggal kata dengan tanda hubung.
Font.registerHyphenationCallback((word) => [word]);

const c = {
  ink: "#1d1c1a",
  ink2: "#4a4741",
  muted: "#78736a",
  line: "#e2dbd0",
  lineStrong: "#cfc6b8",
};
const tone: Record<StampTone, string> = {
  muted: c.muted,
  moss: "#3c6b45",
  amber: "#8a5a0f",
  clay: "#a3472a",
};

const st = StyleSheet.create({
  page: {
    fontFamily: "Geist",
    fontSize: 10,
    lineHeight: 1.5,
    color: c.ink,
    paddingVertical: 48,
    paddingHorizontal: 52,
  },
  row: { flexDirection: "row" },
  between: { flexDirection: "row", justifyContent: "space-between" },
  label: {
    fontSize: 7.5,
    fontWeight: 600,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    color: c.muted,
  },
  small: { fontSize: 9, color: c.ink2 },
  mutedSmall: { fontSize: 9, color: c.muted },
});

export function InvoicePdf({ b, s }: { b: BookingWithTotals; s: Settings }) {
  const t = b.totals;
  const nights = b.weekdayNights + b.weekendNights;
  const stamp = invoiceStamp(b);
  const lines = invoiceLines(b);
  const contact = [s.whatsapp && `WA ${s.whatsapp}`, s.email].filter(Boolean).join(" · ");

  return (
    <Document
      title={`Invoice ${b.invoiceNumber}`}
      author={s.villaName}
      subject={`Invoice ${b.guestName}`}
      creator={s.villaName}
      producer={s.villaName}
      language="id-ID"
    >
      <Page size="A4" style={st.page}>
        {/* Kop */}
        <View style={[st.between, { borderBottomWidth: 1, borderBottomColor: c.ink, paddingBottom: 18 }]}>
          <View style={{ maxWidth: 260 }}>
            <Text style={{ fontFamily: "Fraunces", fontSize: 20, lineHeight: 1.2 }}>{s.villaName}</Text>
            {s.address ? <Text style={[st.small, { marginTop: 6 }]}>{s.address}</Text> : null}
            {contact ? <Text style={st.small}>{contact}</Text> : null}
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={[st.label, { fontSize: 8.5, letterSpacing: 1.6 }]}>Invoice</Text>
            <Text style={{ fontFamily: "GeistMono", fontSize: 11, marginTop: 3 }}>{b.invoiceNumber}</Text>
            <Text style={[st.small, { marginTop: 2 }]}>Tanggal: {fmtDateFull(todayWIB(b.createdAt))}</Text>
          </View>
        </View>

        {/* Tamu & menginap */}
        <View style={[st.row, { paddingVertical: 18, gap: 18 }]}>
          <View style={{ flex: 1 }}>
            <Text style={st.label}>Ditagihkan kepada</Text>
            <Text style={{ fontSize: 11, fontWeight: 500, marginTop: 4 }}>{b.guestName}</Text>
            {b.guestPhone ? <Text style={st.small}>{b.guestPhone}</Text> : null}
            <Text style={st.small}>{b.guestCount} orang</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={st.label}>Menginap</Text>
            <Text style={{ marginTop: 4 }}>
              {fmtDateFull(b.checkIn)} <Text style={{ color: c.muted }}>({s.checkInTime})</Text>
            </Text>
            <Text>
              s.d. {fmtDateFull(b.checkOut)} <Text style={{ color: c.muted }}>({s.checkOutTime})</Text>
            </Text>
            <Text style={st.small}>{nights} malam</Text>
          </View>
          <View>
            <Text
              style={{
                transform: "rotate(-3deg)",
                borderWidth: 1.5,
                borderColor: tone[stamp.tone],
                color: tone[stamp.tone],
                borderRadius: 2,
                paddingVertical: 3,
                paddingHorizontal: 8,
                fontSize: 9,
                fontWeight: 600,
                letterSpacing: 1.2,
                textTransform: "uppercase",
              }}
            >
              {stamp.text}
            </Text>
          </View>
        </View>

        {/* Rincian */}
        <View
          style={[
            st.between,
            { borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.lineStrong, paddingVertical: 6 },
          ]}
        >
          <Text style={st.label}>Keterangan</Text>
          <Text style={st.label}>Jumlah</Text>
        </View>
        {lines.map((l, i) => (
          <View key={i} wrap={false} style={[st.between, { borderBottomWidth: 1, borderBottomColor: c.line, paddingVertical: 8 }]}>
            <View style={{ flex: 1, paddingRight: 16 }}>
              <Text>{l.label}</Text>
              {l.detail ? <Text style={st.mutedSmall}>{l.detail}</Text> : null}
            </View>
            <Text>{rupiah(l.amount)}</Text>
          </View>
        ))}
        {b.discount > 0 ? (
          <View style={[st.between, { borderBottomWidth: 1, borderBottomColor: c.line, paddingVertical: 8 }]}>
            <Text>Diskon</Text>
            <Text>− {rupiah(b.discount)}</Text>
          </View>
        ) : null}

        {/* Total */}
        <View wrap={false} style={{ marginTop: 12, marginLeft: "auto", width: 230, gap: 3 }}>
          <View style={st.between}>
            <Text style={{ fontSize: 11.5, fontWeight: 600 }}>Total</Text>
            <Text style={{ fontSize: 11.5, fontWeight: 600 }}>{rupiah(t.total)}</Text>
          </View>
          {b.payments.map((p) => (
            <View key={p.id} style={[st.between, { gap: 8 }]}>
              <Text style={[st.small, { flex: 1 }]}>
                {p.note || "Pembayaran"} · {fmtDateFull(p.paidAt)}
                <Text style={{ color: c.muted }}> ({methodLabel[p.method]})</Text>
              </Text>
              <Text style={st.small}>− {rupiah(p.amount)}</Text>
            </View>
          ))}
          <View style={[st.between, { marginTop: 6, borderTopWidth: 1.5, borderTopColor: c.ink, paddingTop: 5 }]}>
            <Text style={{ fontSize: 11.5, fontWeight: 600 }}>{t.balance > 0 ? "Sisa tagihan" : "Sisa"}</Text>
            <Text style={{ fontSize: 11.5, fontWeight: 600 }}>{rupiah(Math.max(0, t.balance))}</Text>
          </View>
        </View>

        {/* Pembayaran & catatan */}
        {s.bankAccount || s.invoiceNote ? (
          <View wrap={false} style={[st.row, { marginTop: 30, borderTopWidth: 1, borderTopColor: c.line, paddingTop: 16, gap: 18 }]}>
            {s.bankAccount ? (
              <View style={{ flex: 1 }}>
                <Text style={st.label}>Pembayaran ke</Text>
                <Text style={{ fontWeight: 500, marginTop: 4 }}>{s.bankName}</Text>
                <Text style={{ fontFamily: "GeistMono", fontSize: 11 }}>{s.bankAccount}</Text>
                <Text style={st.small}>a.n. {s.bankHolder}</Text>
              </View>
            ) : null}
            {s.invoiceNote ? (
              <View style={{ flex: 1 }}>
                <Text style={st.label}>Ketentuan</Text>
                <Text style={[st.small, { marginTop: 4 }]}>{s.invoiceNote}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        <Text style={[st.mutedSmall, { marginTop: 30, textAlign: "center" }]}>
          Terima kasih telah memilih {s.villaName}.
        </Text>
      </Page>
    </Document>
  );
}

export function renderInvoicePdf(b: BookingWithTotals, s: Settings) {
  return renderToBuffer(<InvoicePdf b={b} s={s} />);
}
