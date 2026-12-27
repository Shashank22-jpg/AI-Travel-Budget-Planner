import { ArrowRight } from 'lucide-react';
export function FaqPage() {
  return (
    <section className="wrap inner guide">
      <h1>How it works</h1>
      <p>
        Choose a route, departure date, trip length and group size. The estimate covers the whole group.
        You can edit the assumptions behind each cost.
      </p>
      <h2>Travel</h2>
      <p>
        Selected Indian routes show published train fares by service and class, or starting bus prices.
        These prices are dated references. Where no fare is listed, a distance estimate is used. The
        return starts at the same price. On supported routes you can select a different return service
        and class. You can also enter the complete group total. Check stations, dates, fees and available
        seats on the booking site.
      </p>
      <h2>Rooms and meals</h2>
      <p>
        A five-day trip includes four nights. Room costs depend on the month and number of rooms. Food
        and activity prices are per person. Local transport is shared by the group.
      </p>
      <h2>Where do prices come from?</h2>
      <p>
        Open the source beside each published price to review current terms. Prices without a source are
        estimates. Enter the final travel or hotel checkout amount for everyone in INR, including fees.
        Changing dates or group size clears those amounts. Converted prices use Frankfurter reference
        rates and may differ from your card rate.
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
