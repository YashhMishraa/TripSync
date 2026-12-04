import { useEffect, useState } from "react";

import {
  Plane,
  CalendarDays,
  Clock,
  ArrowRight,
} from "lucide-react";

import Card from "./ui/Card";
import { fetchTrips } from "../services/trip.service";

function FlightCard() {
  const [trips, setTrips] = useState<
    Awaited<ReturnType<typeof fetchTrips>>
  >([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Fetch logged-in user's trips
  useEffect(() => {
    let isActive = true;

    async function loadTrips() {
      try {
        setIsLoading(true);
        setLoadError("");

        const response = await fetchTrips();

        if (isActive) {
          setTrips(response);
        }
      } catch (error) {
        console.error("Unable to load travel plans:", error);

        if (isActive) {
          setLoadError("Unable to load your travel plans.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadTrips();

    return () => {
      isActive = false;
    };
  }, []);

  // Find the next planned trip
  const upcomingTrips = trips
    .filter(
      (trip) =>
        trip.status !== "COMPLETED" &&
        trip.startDate !== null
    )
    .sort(
      (a, b) =>
        new Date(a.startDate!).getTime() -
        new Date(b.startDate!).getTime()
    );

  const nextTrip = upcomingTrips[0];

  const formatDate = (date: string | null) => {
    if (!date) return "Not selected";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <Card
      variant="glass"
      padding="none"
      className="rounded-[26px] bg-[#F0DDE2] p-5 text-[#30252A] shadow-lg"
    >

      {/* Header */}

      <div className="flex items-center justify-between">

        <div className="flex items-center gap-3">

          <div className="rounded-full bg-[#30252A] p-2 text-white">
            <Plane size={19} />
          </div>

          <h2 className="text-xl font-bold tracking-wide">
            UPCOMING TRIP
          </h2>

        </div>

        <span className="rounded-full bg-white/60 px-3 py-1 text-[10px] font-medium">
          My Travel Plan
        </span>

      </div>

      {/* Loading */}

      {isLoading && (
        <div className="py-10 text-center text-sm text-gray-500">
          Loading your travel plans...
        </div>
      )}

      {/* Error */}

      {loadError && (
        <div className="py-10 text-center text-sm text-red-600" role="alert">
          {loadError}
        </div>
      )}

      {/* Trip Details */}

      {!isLoading && !loadError && nextTrip && (

        <div className="mt-6 space-y-5">

          {/* Travel Route */}

          <div className="flex items-center justify-between gap-3">

            <div className="min-w-0">

              <p className="text-[10px] text-gray-500">
                DEPARTURE
              </p>

              <p className="mt-1 truncate text-sm font-semibold">
                {nextTrip.departureCity || "City not selected"}
              </p>

            </div>

            <div className="flex shrink-0 items-center gap-2 text-gray-500">

              <ArrowRight size={18} />

              <Plane size={19} />

            </div>

            <div className="min-w-0 text-right">

              <p className="text-[10px] text-gray-500">
                DESTINATION
              </p>

              <p className="mt-1 truncate text-sm font-semibold">
                {nextTrip.destination}
              </p>

              <p className="text-[10px] text-gray-500">
                {nextTrip.country}
              </p>

            </div>

          </div>

          <div className="border-t border-black/10" />

          {/* Travel Dates */}

          <div className="grid grid-cols-2 gap-4">

            <div>

              <p className="flex items-center gap-2 text-xs text-gray-600">
                <CalendarDays size={14} />
                Travel starts
              </p>

              <p className="mt-2 text-sm font-semibold">
                {formatDate(nextTrip.startDate)}
              </p>

            </div>

            <div>

              <p className="flex items-center gap-2 text-xs text-gray-600">
                <Clock size={14} />
                Travel ends
              </p>

              <p className="mt-2 text-sm font-semibold">
                {formatDate(nextTrip.endDate)}
              </p>

            </div>

          </div>

          <div className="border-t border-black/10" />

          <p className="text-xs text-gray-500">
            Trip status: {nextTrip.status}
          </p>

        </div>

      )}

      {/* No Upcoming Trip */}

      {!isLoading && !loadError && !nextTrip && (

        <div className="py-10 text-center">

          <Plane
            size={35}
            className="mx-auto text-gray-400"
          />

          <p className="mt-3 text-sm font-semibold">
            No upcoming trips
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Plan your next adventure with TripSync.
          </p>

        </div>

      )}

      <p className="mt-4 text-[10px] text-gray-500">
        Travel information retrieved from your saved trips. Not a flight booking.
      </p>

    </Card>
  );
}

export default FlightCard;