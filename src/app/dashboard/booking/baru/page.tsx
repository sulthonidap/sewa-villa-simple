import { getSettings } from "@/lib/data";
import { requireAdmin } from "@/lib/session";
import { createBooking } from "@/lib/actions";
import { addDays } from "@/lib/pricing";
import { PageHeader } from "@/components/ui";
import { BookingForm } from "../booking-form";

export const metadata = { title: "Booking baru" };

export default async function NewBookingPage({
  searchParams,
}: PageProps<"/dashboard/booking/baru">) {
  await requireAdmin();
  const [settings, sp] = await Promise.all([getSettings(), searchParams]);
  const checkIn =
    typeof sp.checkIn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sp.checkIn) ? sp.checkIn : "";

  return (
    <>
      <PageHeader
        title="Booking baru"
        back={{ href: "/dashboard/booking", label: "Booking" }}
      />
      <BookingForm
        action={createBooking}
        submitLabel="Simpan booking"
        standardPrice={{ weekday: settings.weekdayPrice, weekend: settings.weekendPrice }}
        maxGuests={settings.maxGuests}
        defaults={{
          guestName: "",
          guestPhone: "",
          guestCount: 2,
          checkIn,
          checkOut: checkIn ? addDays(checkIn, 1) : "",
          weekdayPrice: settings.weekdayPrice,
          weekendPrice: settings.weekendPrice,
          discount: 0,
          notes: "",
          extras: [],
        }}
      />
    </>
  );
}
