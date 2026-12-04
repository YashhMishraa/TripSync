import { useEffect, useState } from "react";

import {
  MoreHorizontal,
  Plane,
  Target,
} from "lucide-react";

import Card from "./ui/Card";
import SectionHeading from "./SectionHeading";

import { fetchTrips } from "../services/trip.service";

function TravelAnalytics() {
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
        console.error("Unable to load travel analytics:", error);

        if (isActive) {
          setLoadError("Unable to load your travel statistics.");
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

  // Calculate actual statistics
  const totalTrips = trips.length;

  const totalDestinations = new Set(
    trips.map((trip) => trip.destination.trim().toLowerCase())
  ).size;

  const totalCountries = new Set(
    trips.map((trip) => trip.country.trim().toLowerCase())
  ).size;

  const completedTrips = trips.filter(
    (trip) => trip.status === "COMPLETED"
  ).length;

  const travelProgress =
    totalTrips > 0
      ? Math.round((completedTrips / totalTrips) * 100)
      : 0;

  const statistics = [
    {
      title: "Total Trips",
      value: totalTrips,
      progress: totalTrips > 0 ? 100 : 0,
    },
    {
      title: "Destinations",
      value: totalDestinations,
      progress:
        totalTrips > 0
          ? Math.round((totalDestinations / totalTrips) * 100)
          : 0,
    },
    {
      title: "Completed",
      value: completedTrips,
      progress: travelProgress,
    },
  ];

  return (
    <Card
      variant="glass"
      padding="md"
      className="h-full"
    >

      {/* Header */}

      <div className="mb-6 flex items-center justify-between">

        <div className="flex items-center gap-3">

          <div className="rounded-full bg-orange-500/20 p-3 text-orange-400">
            <Plane size={20} />
          </div>

          <SectionHeading
            title="Travel Analytics"
            subtitle="Your travel statistics"
          />

        </div>

        <button
          type="button"
          aria-label="More analytics options"
          className="rounded-full p-2 transition hover:bg-white/10"
        >
          <MoreHorizontal size={22} />
        </button>

      </div>

      {/* Loading State */}

      {isLoading && (
        <div className="py-10 text-center text-sm text-white/60">
          Loading your travel statistics...
        </div>
      )}

      {/* Error State */}

      {loadError && (
        <div
          className="py-10 text-center text-sm text-red-400"
          role="alert"
        >
          {loadError}
        </div>
      )}

      {/* Statistics */}

      {!isLoading && !loadError && (
        <>

          <div className="grid grid-cols-3 gap-2">

            {statistics.map((statistic) => (

              <div
                key={statistic.title}
                className="flex flex-col items-center text-center"
              >

                <div
                  className="relative flex h-24 w-24 items-center justify-center rounded-full p-[8px] sm:h-28 sm:w-28"
                  style={{
                    background: `conic-gradient(#FF9654 ${statistic.progress}%, #DCEBE5 ${statistic.progress}% 100%)`,
                  }}
                >

                  <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#29494A]">

                    <span className="text-2xl font-bold sm:text-3xl">
                      {statistic.value}
                    </span>

                    <span className="mt-1 text-[10px] text-white/60 sm:text-xs">
                      {statistic.title}
                    </span>

                  </div>

                </div>

              </div>

            ))}

          </div>

          {/* Trip Completion Progress */}

          <div className="mt-7 border-t border-white/15 pt-5">

            <div className="mb-4 flex items-center justify-between">

              <div className="flex items-center gap-2">

                <Target size={19} className="text-orange-400" />

                <h3 className="text-sm font-medium">
                  Trip Completion
                </h3>

              </div>

              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#263F40]">
                {travelProgress}%
              </span>

            </div>

            {/* Progress Bar */}

            <div
              className="h-3 overflow-hidden rounded-full bg-white/20"
              role="progressbar"
              aria-label="Trip completion progress"
              aria-valuenow={travelProgress}
              aria-valuemin={0}
              aria-valuemax={100}
            >

              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${travelProgress}%`,
                  background:
                    "repeating-linear-gradient(135deg, #DCEBE5 0px, #DCEBE5 6px, #B4C8BE 6px, #B4C8BE 10px)",
                }}
              />

            </div>

            <p className="mt-3 text-xs text-white/60">
              You've completed {completedTrips} out of {totalTrips} trips.
            </p>

          </div>

        </>
      )}

    </Card>
  );
}

export default TravelAnalytics;