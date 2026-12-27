import { ArrowRight } from 'lucide-react';
export function FaqPage() {
  return (
    <section className="wrap inner guide">
      <h1>How it works</h1>
      <p>
        Choose a route, month, trip length and group size. The estimate covers the whole group. You can
        edit the assumptions behind each cost.
      </p>
      <h2>Travel</h2>
      <p>
        Fares are rough estimates based on straight-line distance and a minimum per person. A return trip
        counts both directions. Check schedules and fares with a carrier before booking.
      </p>
      <h2>Rooms and meals</h2>
      <p>
        A five-day trip includes four nights. Room costs depend on the month and number of rooms. Food
        and activity prices are per person. Local transport is shared by the group.
      </p>
      <h2>Where do prices come from?</h2>
      <p>
        Featured places use sample city budgets. Other places use regional estimates. The calendar and
        exchange rates are approximate. You can enter a quoted price in your display currency for a more
        accurate total.
      </p>
      <h2>Where are my trips saved?</h2>
      <p>
        Plans and favorites are stored in this browser on this device. Use Print in your budget to keep a
        PDF before clearing your browser data.
      </p>
      <a className="primary" href="#/home">
        Plan a trip <ArrowRight size={18} />
      </a>
    </section>
  );
}
