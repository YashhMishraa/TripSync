import { useEffect, useState } from "react";

import {
  Heart,
  Star,
  MapPin,
  ArrowUpRight,
} from "lucide-react";

import { Link } from "react-router";

import Card from "./ui/Card";
import SectionHeading from "./SectionHeading";

import { fetchDestinations } from "../services/destination.service";
import type { Destination } from "../types/destination";
import { useFavorites } from "../hooks/useFavorites";

// Curated dashboard destinations
const preferredDestinations = [
  "cappadocia",
  "bali",
  "kyoto",
];

function FavoriteDestinations() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const { isFavorite, toggleFavorite } = useFavorites();

  // Fetch destinations from PostgreSQL
  useEffect(() => {
    let isActive = true;

    async function loadDestinations() {
      try {
        setIsLoading(true);
        setLoadError("");

        const response = await fetchDestinations();

        if (!isActive) return;

        const curatedDestinations = preferredDestinations.flatMap(
          (keyword) => {
            const destination = response.find(
              (item) =>
                item.slug.toLowerCase().includes(keyword) ||
                item.name.toLowerCase().includes(keyword)
            );

            return destination ? [destination] : [];
          }
        );

        setDestinations(
          curatedDestinations.length === 3
            ? curatedDestinations
            : response.slice(0, 3)
        );
      } catch (error) {
        console.error("Unable to load favorite destinations:", error);

        if (isActive) {
          setLoadError("Unable to load destinations. Please try again.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadDestinations();

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <section className="text-white">

      {/* Section Header */}

      <SectionHeading
        title="Favorite Destinations"
        subtitle="Discover places worth exploring"
        action={
          <Link
            to="/explore"
            className="rounded-full border border-white/30 px-4 py-2 text-sm transition hover:bg-white/10"
          >
            Explore all →
          </Link>
        }
      />

      {/* Loading State */}

      {isLoading && (
        <div className="py-10 text-center text-sm text-white/60">
          Loading destinations...
        </div>
      )}

      {/* Error State */}

      {loadError && (
        <div className="py-10 text-center text-sm text-red-400" role="alert">
          {loadError}
        </div>
      )}

      {/* Empty State */}

      {!isLoading && !loadError && destinations.length === 0 && (
        <div className="py-10 text-center text-sm text-white/60">
          No destinations available.
        </div>
      )}

      {/* Destination Cards */}

      {!isLoading && !loadError && destinations.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {destinations.map((destination) => {

            const destinationIsFavorite = isFavorite(destination.id);

            return (
              <Card
                key={destination.id}
                variant="glass"
                padding="none"
                className="group overflow-hidden transition duration-300 hover:-translate-y-1"
              >

                {/* Image */}

                <div className="relative h-48 overflow-hidden">

                  {destination.image ? (
                    <img
                      src={destination.image}
                      alt={destination.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full bg-gradient-to-br from-teal-900 to-slate-900" />
                  )}

                  {/* Location */}

                  <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-black/50 px-3 py-1.5 text-xs text-white backdrop-blur-md">

                    <MapPin
                      size={13}
                      className="text-orange-400"
                    />

                    {destination.name}, {destination.country}

                  </div>

                  {/* Favorite Button */}

                  <button
                    type="button"
                    aria-label={
                      destinationIsFavorite
                        ? "Remove from favorites"
                        : "Add to favorites"
                    }
                    aria-pressed={destinationIsFavorite}
                    onClick={() => toggleFavorite(destination.id)}
                    className="absolute right-3 top-3 rounded-full bg-black/50 p-2 text-white backdrop-blur-md transition hover:bg-black/70"
                  >

                    <Heart
                      size={18}
                      fill={
                        destinationIsFavorite
                          ? "#FF9654"
                          : "none"
                      }
                      color={
                        destinationIsFavorite
                          ? "#FF9654"
                          : "white"
                      }
                    />

                  </button>

                </div>

                {/* Destination Information */}

                <div className="p-4">

                  <h3 className="text-base font-semibold">
                    {destination.name} Escape
                  </h3>

                  <p className="mt-2 min-h-10 text-xs leading-5 text-white/60">
                    {destination.description}
                  </p>

                  {/* Budget and Rating */}

                  <div className="mt-4 flex items-center justify-between">

                    <div>

                      <p className="text-[11px] text-white/50">
                        Estimated budget
                      </p>

                      <p className="mt-1 font-semibold text-orange-300">
                        {destination.budget !== null
                          ? `₹${destination.budget.toLocaleString("en-IN")}`
                          : "Not available"}
                      </p>

                    </div>

                    <div className="flex items-center gap-1 text-sm">

                      <Star
                        size={15}
                        fill="#FFB347"
                        color="#FFB347"
                      />

                      <span className="font-semibold">
                        {destination.rating ?? "N/A"}
                      </span>

                    </div>

                  </div>

                  {/* View Destination */}

                  <Link
                    to={`/explore?search=${encodeURIComponent(destination.name)}`}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 py-2.5 text-sm transition hover:border-orange-400 hover:bg-orange-500/10 hover:text-orange-300"
                  >
                    View Destination

                    <ArrowUpRight size={16} />

                  </Link>

                </div>

              </Card>
            );
          })}

        </div>
      )}

      <p className="mt-3 text-xs text-white/40">
        Destination budgets and ratings are estimated values.
      </p>

    </section>
  );
}

export default FavoriteDestinations;