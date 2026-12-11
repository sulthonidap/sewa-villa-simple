import { notFound } from "next/navigation";
import { getBooking, getSettings } from "@/lib/data";
import { updateBooking } from "@/lib/actions";
import { PageHeader } from "@/components/ui";
import { BookingForm } from "../../booking-form";

export const metadata = { title: "Edit booking" };

export default async function EditBookingPage({
  params,
}: PageProps<"/dashboard/booking/[id]/edit">) {
  const { id } = await params;
  const [b, settings] = await Promise.all([getBooking(Number(id)), getSettings()]);
  if (!b) notFound();

  return (
    <>
      <PageHeader
        title="Edit booking"
        description={b.invoiceNumber}
        back={{ href: `/dashboard/booking/${b.id}`, label: b.guestName }}
      />
      <BookingForm
        action={updateBooking.bind(null, b.id)}
        submitLabel="Simpan perubahan"
        standardPrice={{ weekday: settings.weekdayPrice, weekend: settings.weekendPrice }}
        maxGuests={settings.maxGuests}
        defaults={{
          guestName: b.guestName,
          guestPhone: b.guestPhone,
          guestCount: b.guestCount,
          checkIn: b.checkIn,
          checkOut: b.checkOut,
          weekdayPrice: b.weekdayPrice,
          weekendPrice: b.weekendPrice,
          discount: b.discount,
          notes: b.notes,
          extras: b.extras.map(({ label, qty, price }) => ({ label, qty, price })),
        }}
      />
    </>
  );
}
