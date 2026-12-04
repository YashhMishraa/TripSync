import { useEffect, useMemo, useState } from "react";

import {
  fetchTrips,
  updateTrip as updateTripAPI,
  deleteTrip as deleteTripAPI,
  type Trip as ApiTrip,
  type TripStatus as ApiTripStatus,
} from "../services/trip.service";

import {
  fetchItinerary,
  createItineraryItem,
  updateItineraryItem,
  deleteItineraryItem,
  type ItineraryItem,
} from "../services/itinerary.service";

import PageHeader from "../components/PageHeader";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";

import {
  CalendarDays,
  MapPin,
  Users,
  Wallet,
  Clock,
  Search,
  CheckCircle2,
  Bookmark,
  Plane,
  ChevronDown,
  X,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";

type TripStatus = "Upcoming" | "Completed" | "Saved";

type Trip = {
  id: string;
  name: string;
  country: string;
  status: TripStatus;
  startDate: string;
  duration: string;
  travelers: number;
  budget: number;
  budgetLimit?: number;
  image: string;
  activities: string[];
  itinerary: string[];
};

function mapApiTrip(apiTrip: ApiTrip): Trip {
  const statusMap: Record<ApiTripStatus, TripStatus> = {
    PLANNING: "Saved",
    UPCOMING: "Upcoming",
    COMPLETED: "Completed",
  };

  const formattedDate = apiTrip.startDate
    ? new Date(apiTrip.startDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Date not selected";

  return {
    id: apiTrip.id,
    name: apiTrip.title,
    country: apiTrip.country,
    status: statusMap[apiTrip.status],
    startDate: formattedDate,
    duration: apiTrip.duration,
    travelers: apiTrip.travelers,
    budget: apiTrip.budget ?? 0,
    budgetLimit: apiTrip.budgetLimit ?? undefined,
    image: apiTrip.image ?? "",
    activities: apiTrip.activities ?? [],
    itinerary: apiTrip.itineraryText ?? [],
  };
}


const filters = [
  "All Trips",
  "Upcoming",
  "Completed",
  "Saved",
] as const;

type TripFilter = (typeof filters)[number];

function MyTrips() {
    const [trips, setTrips] = useState<Trip[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isActive = true;

    async function loadTrips() {
      try {
        setIsLoading(true);
        setLoadError("");

        const response = await fetchTrips();

        if (isActive) {
          setTrips(response.map(mapApiTrip));
        }
      } catch (error) {
        console.error("Unable to fetch trips:", error);

        if (isActive) {
          setLoadError("Unable to load your trips. Please try again.");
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

    
  const [activeFilter, setActiveFilter] =
    useState<TripFilter>("All Trips");
  const [search, setSearch] = useState("");
  const [expandedTrip, setExpandedTrip] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);

  const [tripToDelete, setTripToDelete] = useState<string | null>(null);

  const [editError, setEditError] = useState("");

  // Itinerary management states
  const [itineraryItems, setItineraryItems] = useState<
    Record<string, ItineraryItem[]>
  >({});

  const [itineraryLoading, setItineraryLoading] = useState(false);
  const [itineraryError, setItineraryError] = useState("");

  const [showItineraryForm, setShowItineraryForm] = useState(false);

  const [activeItineraryTrip, setActiveItineraryTrip] = useState<string | null>(
    null
  );

  const [editingItineraryItem, setEditingItineraryItem] =
    useState<ItineraryItem | null>(null);

  const [itineraryTitle, setItineraryTitle] = useState("");
  const [itineraryDescription, setItineraryDescription] = useState("");
  const [itineraryLocation, setItineraryLocation] = useState("");
  const [itineraryDate, setItineraryDate] = useState("");
  const [itineraryStartTime, setItineraryStartTime] = useState("");
  const [itineraryEndTime, setItineraryEndTime] = useState("");

  const filteredTrips = useMemo(() => {
    const query = search.toLowerCase().trim();

    return trips.filter((trip) => {
      const matchesSearch =
        trip.name.toLowerCase().includes(query) ||
        trip.country.toLowerCase().includes(query);

      const matchesFilter =
        activeFilter === "All Trips" ||
        trip.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [trips, activeFilter, search]);

  // Automatically load itinerary when a trip is expanded
    useEffect(() => {
      if (!expandedTrip) return;

      let isActive = true;

      const loadItinerary = async () => {
        try {
          setItineraryLoading(true);
          setItineraryError("");

          const response = await fetchItinerary(expandedTrip);

          if (isActive) {
            setItineraryItems((previous) => ({
              ...previous,
              [expandedTrip]: response,
            }));
          }
        } catch (error) {
          console.error("Unable to fetch itinerary:", error);

          if (isActive) {
            setItineraryError("Unable to load itinerary. Please try again.");
          }
        } finally {
          if (isActive) {
            setItineraryLoading(false);
          }
        }
      };

      loadItinerary();

      return () => {
        isActive = false;
      };
    }, [expandedTrip]);
  const updateTripStatus = async (
    id: string,
    status: TripStatus
  ) => {
  try {
    const statusMap: Record<TripStatus, ApiTripStatus> = {
      Saved: "PLANNING",
      Upcoming: "UPCOMING",
      Completed: "COMPLETED",
    };

    await updateTripAPI(id, {
      status: statusMap[status],
    });

    setTrips((previous) =>
      previous.map((trip) =>
        trip.id === id ? { ...trip, status } : trip
      )
    );

    setMessage("Trip status updated successfully!");
  } catch (error) {
    console.error("Unable to update trip status:", error);
    setMessage("Unable to update trip status. Please try again.");
  }
};
  // Save edited trip details

const saveTripEdits = async () => {
  if (!editingTrip) return;

  if (!editingTrip.name.trim()) {
    setEditError("Please enter a trip name.");
    return;
  }

  if (!Number.isFinite(editingTrip.budget) || editingTrip.budget < 0) {
    setEditError("Please enter a valid budget.");
    return;
  }

  if (
    editingTrip.budgetLimit !== undefined &&
    (!Number.isFinite(editingTrip.budgetLimit) ||
      editingTrip.budgetLimit < 0)
  ) {
    setEditError("Please enter a valid total budget.");
    return;
  }

  if (
    !Number.isInteger(editingTrip.travelers) ||
    editingTrip.travelers < 1
  ) {
    setEditError("At least one traveller is required.");
    return;
  }

  try {
    const statusMap: Record<TripStatus, ApiTripStatus> = {
      Saved: "PLANNING",
      Upcoming: "UPCOMING",
      Completed: "COMPLETED",
    };

    const parsedDate =
      editingTrip.startDate === "Date not selected"
        ? null
        : new Date(editingTrip.startDate);

    if (parsedDate && Number.isNaN(parsedDate.getTime())) {
      setEditError("Please enter a valid start date.");
      return;
    }

    await updateTripAPI(editingTrip.id, {
      title: editingTrip.name.trim(),
      travelers: editingTrip.travelers,
      budget: editingTrip.budget,
      budgetLimit: editingTrip.budgetLimit ?? null,
      duration: editingTrip.duration,
      startDate: parsedDate
        ? parsedDate.toISOString().split("T")[0]
        : null,
      status: statusMap[editingTrip.status],
    });

    setTrips((previous) =>
      previous.map((trip) =>
        trip.id === editingTrip.id ? editingTrip : trip
      )
    );

    setEditingTrip(null);
    setEditError("");
    setMessage("Trip details updated successfully!");
  } catch (error) {
    console.error("Unable to update trip:", error);
    setEditError("Unable to update trip. Please try again.");
  }
};

  // Request deletion confirmation

const removeSavedTrip = (id: string) => {
  setTripToDelete(id);
};

// Confirm deletion

const confirmRemoveSavedTrip = async () => {
  if (tripToDelete === null) return;

  try {
    await deleteTripAPI(tripToDelete);

    setTrips((previous) =>
      previous.filter((trip) => trip.id !== tripToDelete)
    );

    setExpandedTrip(null);
    setTripToDelete(null);

    setMessage("Trip deleted successfully!");
  } catch (error) {
    console.error("Unable to delete trip:", error);
    setMessage("Unable to delete trip. Please try again.");
  }
};
    // Save a new or edited itinerary activity
  const saveItineraryActivity = async () => {
    if (!activeItineraryTrip) return;

    if (!itineraryTitle.trim()) {
      setItineraryError("Please enter an activity title.");
      return;
    }

    if (!itineraryDate) {
      setItineraryError("Please select an activity date.");
      return;
    }

    try {
      setItineraryLoading(true);
      setItineraryError("");

      const activityData = {
        title: itineraryTitle.trim(),
        description: itineraryDescription.trim() || null,
        location: itineraryLocation.trim() || null,
        date: new Date(`${itineraryDate}T00:00:00`).toISOString(),
        startTime: itineraryStartTime || null,
        endTime: itineraryEndTime || null,
      };

      if (editingItineraryItem) {
        await updateItineraryItem(
          activeItineraryTrip,
          editingItineraryItem.id,
          activityData
        );
      } else {
        await createItineraryItem(
          activeItineraryTrip,
          activityData
        );
      }

      // Refresh itinerary from backend
      const updatedItems = await fetchItinerary(activeItineraryTrip);

      setItineraryItems((previous) => ({
        ...previous,
        [activeItineraryTrip]: updatedItems,
      }));

      setShowItineraryForm(false);
      setEditingItineraryItem(null);

      setItineraryTitle("");
      setItineraryDescription("");
      setItineraryLocation("");
      setItineraryDate("");
      setItineraryStartTime("");
      setItineraryEndTime("");

      setMessage(
        editingItineraryItem
          ? "Activity updated successfully!"
          : "Activity added successfully!"
      );
    } catch (error) {
      console.error("Unable to save itinerary activity:", error);
      setItineraryError("Unable to save activity. Please try again.");
    } finally {
      setItineraryLoading(false);
    }
  };
  // Delete an itinerary activity
    const handleDeleteItinerary = async (
      tripId: string,
      itemId: string
    ) => {
      const confirmed = window.confirm(
        "Are you sure you want to delete this activity?"
      );

      if (!confirmed) return;

      try {
        setItineraryLoading(true);
        setItineraryError("");

        await deleteItineraryItem(tripId, itemId);

        const updatedItems = await fetchItinerary(tripId);

        setItineraryItems((previous) => ({
          ...previous,
          [tripId]: updatedItems,
        }));

        setMessage("Activity deleted successfully!");
      } catch (error) {
        console.error("Unable to delete activity:", error);
        setItineraryError("Unable to delete activity. Please try again.");
      } finally {
        setItineraryLoading(false);
      }
    };

  const getStatusConfig = (status: TripStatus) => {
    switch (status) {
      case "Upcoming":
        return {
          label: "Upcoming Journey",
          icon: Plane,
          style: "border-sky-400/30 bg-sky-400/15 text-sky-300",
        };

      case "Completed":
        return {
          label: "Completed",
          icon: CheckCircle2,
          style: "border-emerald-400/30 bg-emerald-400/15 text-emerald-300",
        };

      case "Saved":
        return {
          label: "Saved Plan",
          icon: Bookmark,
          style: "border-orange-400/30 bg-orange-400/15 text-orange-300",
        };
    }
  };

  const upcomingCount = trips.filter(
    (trip) => trip.status === "Upcoming"
  ).length;

  const completedCount = trips.filter(
    (trip) => trip.status === "Completed"
  ).length;

  const savedCount = trips.filter(
    (trip) => trip.status === "Saved"
  ).length;

      // Budget Overview

    const tripsWithBudget = trips.filter(
      (trip) =>
        typeof trip.budgetLimit === "number" &&
        Number.isFinite(trip.budgetLimit) &&
        Number.isFinite(trip.budget)
    );

    const totalEstimatedCost = tripsWithBudget.reduce(
      (total, trip) => total + trip.budget,
      0
    );

    const totalTravelBudget = tripsWithBudget.reduce(
      (total, trip) => total + (trip.budgetLimit ?? 0),
      0
    );

    const remainingBudget = totalTravelBudget - totalEstimatedCost;

    const budgetUsedPercentage =
      totalTravelBudget > 0
        ? Math.min(
            (totalEstimatedCost / totalTravelBudget) * 100,
            100
          )
        : 0;

  return (
    <div className="p-4 md:p-7">

      {/* Page Heading */}

      <PageHeader
        eyebrow="YOUR TRAVEL JOURNEY"
        title="My Trips"
        description="Manage your upcoming adventures, revisit your previous journeys and keep track of your saved travel plans."
      />

              {isLoading && (
          <p className="my-6 text-center text-sm text-white/70">
            Loading your trips...
          </p>
        )}

        {loadError && (
          <p className="my-6 text-center text-sm text-red-300">
            {loadError}
          </p>
        )}

        {message && (
          <p className="my-4 text-center text-sm text-emerald-300">
            {message}
          </p>
        )}

      {/* Trip Statistics */}

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/60">Upcoming Trips</p>
            <Plane size={20} className="text-sky-300" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-white">
            {upcomingCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/60">Completed Trips</p>
            <CheckCircle2 size={20} className="text-emerald-300" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-white">
            {completedCount}
          </h2>
        </div>

        <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-white/60">Saved Trips</p>
            <Bookmark size={20} className="text-orange-300" />
          </div>

          <h2 className="mt-3 text-3xl font-bold text-white">
            {savedCount}
          </h2>
        </div>

      </div>
                {/* Budget Overview */}

          <section className="mb-8 rounded-[26px] border border-white/15 bg-white/10 p-5 backdrop-blur-xl md:p-6">

            <div className="mb-6 flex items-center justify-between">

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Travel Budget Overview
                </h2>

                <p className="mt-1 text-xs text-white/50">
                  Your combined trip expenses and budget allocation
                </p>
              </div>

              <div className="rounded-xl bg-orange-500/15 p-3 text-orange-400">
                <Wallet size={22} />
              </div>

            </div>

            {tripsWithBudget.length > 0 ? (

              <>

                {/* Budget Statistics */}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">

                    <p className="text-xs text-white/50">
                      Estimated Trip Cost
                    </p>

                    <p className="mt-2 text-2xl font-bold text-white">
                      ₹{totalEstimatedCost.toLocaleString("en-IN")}
                    </p>

                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">

                    <p className="text-xs text-white/50">
                      Total Travel Budget
                    </p>

                    <p className="mt-2 text-2xl font-bold text-orange-300">
                      ₹{totalTravelBudget.toLocaleString("en-IN")}
                    </p>

                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">

                    <p className="text-xs text-white/50">
                      Remaining Budget
                    </p>

                    <p className={`mt-2 text-2xl font-bold ${
                      remainingBudget >= 0
                        ? "text-emerald-300"
                        : "text-red-300"
                    }`}>
                      ₹{Math.abs(remainingBudget).toLocaleString("en-IN")}
                    </p>

                    {remainingBudget < 0 && (
                      <p className="mt-1 text-xs text-red-300">
                        Amount exceeding your combined budget
                      </p>
                    )}

                  </div>

                </div>

                {/* Budget Utilization */}

                <div className="mt-7">

                  <div className="mb-3 flex items-center justify-between">

                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        Budget Utilization
                      </h3>

                      <p className="mt-1 text-xs text-white/50">
                        Estimated expenses compared with your total budget
                      </p>
                    </div>

                    <span className="rounded-full bg-orange-500/15 px-3 py-1.5 text-xs font-semibold text-orange-300">
                      {budgetUsedPercentage.toFixed(1)}%
                    </span>

                  </div>

                  <div
                    className="h-3 overflow-hidden rounded-full bg-white/15"
                    role="progressbar"
                    aria-label="Travel budget utilization"
                    aria-valuenow={Number(budgetUsedPercentage.toFixed(1))}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >

                    <div
                      className="h-full rounded-full bg-orange-400 transition-all duration-700"
                      style={{
                        width: `${budgetUsedPercentage}%`,
                      }}
                    />

                  </div>

                  <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-white/50">

                    <span>
                      {tripsWithBudget.length} trips with recorded budgets
                    </span>

                    <span>
                      {Math.max(0, 100 - budgetUsedPercentage).toFixed(1)}% budget remaining
                    </span>

                  </div>

                </div>

              </>

            ) : (

              <div className="rounded-xl border border-dashed border-white/20 bg-white/5 p-6 text-center">

                <Wallet size={28} className="mx-auto text-orange-400" />

                <h3 className="mt-3 font-semibold text-white">
                  No Budget Information Yet
                </h3>

                <p className="mt-2 text-xs leading-5 text-white/50">
                  Add an original budget to your trips using Edit Trip
                  to see your combined travel expenses.
                </p>

              </div>

            )}

          </section>

      {/* Search */}

      <div className="mb-6 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3">

        <Search size={19} className="text-white/50" />

        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search your trips or destinations..."
          className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40"
        />

      </div>

      {/* Filters */}

      <div className="mb-6 flex flex-wrap gap-3">

        {filters.map((filter) => (

          <button
            key={filter}
            type="button"
            onClick={() => setActiveFilter(filter)}
            className={`rounded-full border px-5 py-2 text-sm transition ${
              activeFilter === filter
                ? "border-orange-400 bg-orange-500 text-white"
                : "border-white/20 bg-white/5 text-white/70 hover:bg-white/10"
            }`}
          >
            {filter}
          </button>

        ))}

      </div>

      {/* Feedback */}

      {message && (
        <div
          role="status"
          className="mb-5 flex items-center justify-between rounded-xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-300"
        >
          {message}

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setMessage("")}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Trip List Heading */}

      <div className="mb-5">
        <h2 className="text-xl font-semibold text-white">
          {activeFilter === "All Trips" ? "All Your Trips" : activeFilter}
        </h2>

        <p className="mt-1 text-xs text-white/50">
          {filteredTrips.length} trips found
        </p>
      </div>

      {/* Trip Cards */}

      {filteredTrips.length > 0 ? (

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

          {filteredTrips.map((trip) => {

            const isExpanded = expandedTrip === trip.id;

            const currentItinerary = itineraryItems[trip.id] ?? [];

            

            return (

              <Card
                key={trip.id}
                variant="glass"
                padding="none"
                className="overflow-hidden transition hover:border-white/30"
              >

                {/* Destination Image */}

                <div className="relative h-48 overflow-hidden">

                  <img
                    src={trip.image}
                    alt={trip.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

                  {(() => {
                      const status = getStatusConfig(trip.status);
                      const StatusIcon = status.icon;

                      return (
                        <span
                          className={`absolute left-4 top-4 flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md ${status.style}`}
                        >
                          <StatusIcon size={14} />
                          {status.label}
                        </span>
                      );
                    })()}

                  <h3 className="absolute bottom-4 left-5 text-xl font-bold text-white">
                    {trip.name}
                  </h3>

                </div>

                {/* Trip Information */}

                <div className="p-5">

                  <div className="grid grid-cols-2 gap-5">

                    <div className="flex items-center gap-2">
                      <MapPin size={17} className="text-orange-400" />

                      <div>
                        <p className="text-[11px] text-white/45">
                          Destination
                        </p>

                        <p className="text-sm text-white">
                          {trip.country}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <CalendarDays size={17} className="text-orange-400" />

                      <div>
                        <p className="text-[11px] text-white/45">
                          Start Date
                        </p>

                        <p className="text-sm text-white">
                          {trip.startDate}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Clock size={17} className="text-orange-400" />

                      <div>
                        <p className="text-[11px] text-white/45">
                          Duration
                        </p>

                        <p className="text-sm text-white">
                          {trip.duration}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Users size={17} className="text-orange-400" />

                      <div>
                        <p className="text-[11px] text-white/45">
                          Travellers
                        </p>

                        <p className="text-sm text-white">
                          {trip.travelers} People
                        </p>
                      </div>
                    </div>

                  </div>

                  {/* Budget */}

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">

                    <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4">

                        {/* Estimated Trip Cost */}

                        <div>
                          <p className="text-[11px] text-white/45">
                            Estimated Trip Cost
                          </p>

                          <p className="mt-1 font-semibold text-orange-300">
                            ₹{trip.budget.toLocaleString("en-IN")}
                          </p>
                        </div>

                        {/* Original Budget */}

                        <div>
                          <p className="text-[11px] text-white/45">
                            Your Budget
                          </p>

                          <p className="mt-1 font-semibold text-white">
                            {trip.budgetLimit !== undefined
                              ? `₹${trip.budgetLimit.toLocaleString("en-IN")}`
                              : "Not recorded"}
                          </p>
                        </div>

                        {/* Remaining Budget */}

                        {trip.budgetLimit !== undefined && (
                          <div className="col-span-2">

                            <p className="text-[11px] text-white/45">
                              Remaining Budget
                            </p>

                            <p className={`mt-1 font-semibold ${
                              trip.budgetLimit >= trip.budget
                                ? "text-emerald-300"
                                : "text-red-300"
                            }`}>
                              ₹{(trip.budgetLimit - trip.budget).toLocaleString("en-IN")}
                            </p>

                          </div>
                        )}

                      </div>

                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                          if (isExpanded) {
                            setExpandedTrip(null);
                            setActiveItineraryTrip(null);
                          } else {
                            setExpandedTrip(trip.id);
                            setActiveItineraryTrip(trip.id);
                          }
                        }}
                      aria-expanded={isExpanded}
                      className="flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2 text-xs text-white transition hover:border-orange-400 hover:text-orange-300"
                    >
                      {isExpanded ? "Hide Itinerary" : "View Itinerary"}

                      <ChevronDown
                        size={15}
                        className={`transition ${isExpanded ? "rotate-180" : ""}`}
                      />
                    </Button>

                  </div>

                  {/* Expanded Itinerary */}

                    {isExpanded && (

                      <div className="mt-5 rounded-2xl border border-white/10 bg-black/10 p-5">

                        <div className="mb-5 flex items-center justify-between">

                          <div>
                            <h4 className="text-base font-semibold text-white">
                              Your Travel Itinerary
                            </h4>

                            <p className="mt-1 text-xs text-white/50">
                              {trip.duration} · {trip.itinerary.length} planned activities
                            </p>
                          </div>

                          <CalendarDays size={20} className="text-orange-400" />

                        </div>

                        {/* Backend Itinerary Activities */}

                          <div className="mt-5 border-t border-white/10 pt-5">

                            <div className="mb-5 flex items-center justify-between">
                              <div>
                                <h5 className="text-sm font-semibold text-white">
                                  Planned Activities
                                </h5>

                                <p className="mt-1 text-xs text-white/50">
                                  {currentItinerary.length} activities planned
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  setActiveItineraryTrip(trip.id);
                                  setEditingItineraryItem(null);
                                  setItineraryTitle("");
                                  setItineraryDescription("");
                                  setItineraryLocation("");
                                  setItineraryDate("");
                                  setItineraryStartTime("");
                                  setItineraryEndTime("");
                                  setShowItineraryForm(true);
                                }}
                                className="flex items-center gap-2 rounded-xl bg-orange-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-orange-400"
                              >
                                <Plus size={15} />
                                Add Activity
                              </button>
                            </div>

                            {itineraryLoading && activeItineraryTrip === trip.id && (
                              <p className="py-5 text-center text-sm text-white/60">
                                Loading itinerary activities...
                              </p>
                            )}

                            {itineraryError && activeItineraryTrip === trip.id && (
                              <p className="py-4 text-center text-sm text-red-300">
                                {itineraryError}
                              </p>
                            )}

                            {!itineraryLoading &&
                              !itineraryError &&
                              currentItinerary.length === 0 && (
                                <div className="rounded-xl border border-dashed border-white/20 p-6 text-center">
                                  <CalendarDays
                                    size={28}
                                    className="mx-auto text-orange-400"
                                  />

                                  <p className="mt-3 text-sm text-white/70">
                                    No activities added yet.
                                  </p>

                                  <p className="mt-1 text-xs text-white/40">
                                    Start planning your journey by adding your first activity.
                                  </p>
                                </div>
                              )}

                            <div className="space-y-4">

                              {currentItinerary.map((item, index) => (
                                <div
                                  key={item.id}
                                  className="flex gap-3 rounded-xl border border-white/10 bg-white/5 p-4"
                                >
                                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-orange-400/40 bg-[#173B3B] text-xs font-semibold text-orange-300">
                                    {index + 1}
                                  </div>

                                  <div className="min-w-0 flex-1">

                                    <h6 className="font-semibold text-white">
                                      {item.title}
                                    </h6>

                                    {item.description && (
                                      <p className="mt-1 text-xs leading-5 text-white/60">
                                        {item.description}
                                      </p>
                                    )}

                                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-white/50">

                                      <span className="flex items-center gap-1">
                                        <CalendarDays size={13} />
                                        {new Date(item.date).toLocaleDateString("en-IN")}
                                      </span>

                                      {item.location && (
                                        <span className="flex items-center gap-1">
                                          <MapPin size={13} />
                                          {item.location}
                                        </span>
                                      )}

                                      {item.startTime && (
                                        <span className="flex items-center gap-1">
                                          <Clock size={13} />
                                          {item.startTime}
                                          {item.endTime ? ` - ${item.endTime}` : ""}
                                        </span>
                                      )}
                                      {/* Edit and Delete Activity Buttons */}

                                        <div className="mt-4 flex gap-2">

                                          <button
                                            type="button"
                                            onClick={() => {
                                              setActiveItineraryTrip(trip.id);
                                              setEditingItineraryItem(item);

                                              setItineraryTitle(item.title);
                                              setItineraryDescription(item.description ?? "");
                                              setItineraryLocation(item.location ?? "");
                                              setItineraryDate(item.date.slice(0, 10));
                                              setItineraryStartTime(item.startTime ?? "");
                                              setItineraryEndTime(item.endTime ?? "");

                                              setItineraryError("");
                                              setShowItineraryForm(true);
                                            }}
                                            className="flex items-center gap-1 rounded-lg border border-white/15 px-3 py-2 text-xs text-white/70 transition hover:border-orange-400 hover:text-orange-300"
                                          >
                                            <Pencil size={13} />
                                            Edit
                                          </button>

                                          <button
                                            type="button"
                                            onClick={() => handleDeleteItinerary(trip.id, item.id)}
                                            disabled={itineraryLoading}
                                            className="flex items-center gap-1 rounded-lg border border-red-400/20 px-3 py-2 text-xs text-red-300 transition hover:bg-red-500/10 disabled:opacity-50"
                                          >
                                            <Trash2 size={13} />
                                            Delete
                                          </button>

                                        </div>

                                    </div>
                                  </div>
                                </div>
                              ))}

                            </div>

                          </div>

                        {/* Activities */}

                        <div className="mt-6 border-t border-white/10 pt-5">

                          <h5 className="mb-3 text-sm font-semibold text-white">
                            Trip Activities
                          </h5>

                          <div className="flex flex-wrap gap-2">

                            {trip.activities.map((activity) => (

                              <span
                                key={activity}
                                className="rounded-full border border-orange-400/20 bg-orange-500/10 px-3 py-2 text-xs text-orange-300"
                              >
                                {activity}
                              </span>

                            ))}

                          </div>

                        </div>

                      </div>

                    )}
                  {/* Actions */}

                  <div className="mt-5 flex flex-wrap gap-3">

                    {trip.status === "Upcoming" && (

                      <Button
                        type="button"
                        variant="primary"
                        size="md"
                        onClick={() => updateTripStatus(trip.id, "Completed")}
                        className="flex flex-1 items-center justify-center gap-2"
                      >
                        <CheckCircle2 size={15} />
                        Mark as Completed
                      </Button>

                    )}

                    {trip.status === "Saved" && (

                      <Button
                        type="button"
                        variant="primary"
                        size="md"
                        onClick={() => updateTripStatus(trip.id, "Upcoming")}
                        className="flex flex-1 items-center justify-center gap-2"
                      >
                        <Plane size={15} />
                        Move to Upcoming
                      </Button>

                    )}

                    {trip.status === "Completed" && (

                      <span className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-400/10 px-4 py-3 text-xs font-medium text-emerald-300">
                        <CheckCircle2 size={15} />
                        Journey Completed
                      </span>

                    )}

                    {trip.status === "Saved" && (

                      <Button
                      type="button"
                      variant="danger"
                      size="md"
                      onClick={() => removeSavedTrip(trip.id)}
                    >
                      Remove
                    </Button>

                    )}

                    <Button
                      type="button"
                      variant="secondary"
                      size="md"
                      onClick={() => {
                        setEditingTrip({ ...trip });
                        setEditError("");
                      }}
                    >
                      Edit Trip
                    </Button>

                  </div>

                </div>

              </Card>

            );
          })}

        </div>

      ) : (

        <div className="rounded-2xl border border-white/15 bg-white/5 p-10 text-center">

          <Plane size={36} className="mx-auto text-orange-400" />

          <h3 className="mt-4 text-lg font-semibold text-white">
            No trips found
          </h3>

          <p className="mt-2 text-sm text-white/50">
            Try another search or select a different filter.
          </p>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setActiveFilter("All Trips");
            }}
            className="mt-5 text-sm font-semibold text-orange-400 hover:text-orange-300"
          >
            Clear Filters
          </button>

        </div>

      )}

      <p className="mt-6 text-xs text-white/40">
          Your trip changes are saved locally in this browser.
          They are not synchronized with an account or server.
        </p>

        {/* Add/Edit Itinerary Activity Modal */}

            {showItineraryForm && (
              <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

                <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/20 bg-[#173B3B] p-6 shadow-2xl">

                  {/* Modal Header */}

                  <div className="mb-6 flex items-center justify-between">

                    <div>
                      <h2 className="text-xl font-bold text-white">
                        {editingItineraryItem ? "Edit Activity" : "Add New Activity"}
                      </h2>

                      <p className="mt-1 text-xs text-white/50">
                        Plan the activities for your upcoming journey.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setShowItineraryForm(false);
                        setEditingItineraryItem(null);
                        setItineraryError("");
                      }}
                      className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
                    >
                      <X size={19} />
                    </button>

                  </div>

                  {/* Activity Form */}

                  <div className="space-y-4">

                    {/* Activity Title */}

                    <div>
                      <label className="mb-2 block text-sm text-white/70">
                        Activity Title *
                      </label>

                      <input
                        type="text"
                        value={itineraryTitle}
                        onChange={(event) => setItineraryTitle(event.target.value)}
                        placeholder="e.g. Visit Uluwatu Temple"
                        className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-orange-400"
                      />
                    </div>

                    {/* Description */}

                    <div>
                      <label className="mb-2 block text-sm text-white/70">
                        Description
                      </label>

                      <textarea
                        value={itineraryDescription}
                        onChange={(event) => setItineraryDescription(event.target.value)}
                        placeholder="Describe your activity..."
                        rows={3}
                        className="w-full resize-none rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-orange-400"
                      />
                    </div>

                    {/* Location */}

                    <div>
                      <label className="mb-2 block text-sm text-white/70">
                        Location
                      </label>

                      <input
                        type="text"
                        value={itineraryLocation}
                        onChange={(event) => setItineraryLocation(event.target.value)}
                        placeholder="e.g. Uluwatu, Bali"
                        className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-orange-400"
                      />
                    </div>

                    {/* Date */}

                    <div>
                      <label className="mb-2 block text-sm text-white/70">
                        Activity Date *
                      </label>

                      <input
                        type="date"
                        value={itineraryDate}
                        onChange={(event) => setItineraryDate(event.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-orange-400"
                      />
                    </div>

                    {/* Time */}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                      <div>
                        <label className="mb-2 block text-sm text-white/70">
                          Start Time
                        </label>

                        <input
                          type="time"
                          value={itineraryStartTime}
                          onChange={(event) => setItineraryStartTime(event.target.value)}
                          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-orange-400"
                        />
                      </div>

                      <div>
                        <label className="mb-2 block text-sm text-white/70">
                          End Time
                        </label>

                        <input
                          type="time"
                          value={itineraryEndTime}
                          onChange={(event) => setItineraryEndTime(event.target.value)}
                          className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-orange-400"
                        />
                      </div>

                    </div>

                  </div>

                  {/* Error Message */}

                  {itineraryError && (
                    <p className="mt-4 text-sm text-red-300" role="alert">
                      {itineraryError}
                    </p>
                  )}

                  {/* Modal Actions */}

                  <div className="mt-7 flex gap-3">

                    <button
                      type="button"
                      onClick={() => {
                        setShowItineraryForm(false);
                        setEditingItineraryItem(null);
                        setItineraryError("");
                      }}
                      className="flex-1 rounded-xl border border-white/20 py-3 text-sm text-white/70 transition hover:bg-white/10"
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={saveItineraryActivity}
                      disabled={itineraryLoading}
                      className="flex-1 rounded-xl bg-orange-500 py-3 text-sm font-semibold text-white transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {itineraryLoading
                        ? "Saving..."
                        : editingItineraryItem
                          ? "Update Activity"
                          : "Save Activity"}
                    </button>

                  </div>

                </div>

              </div>
            )}

      {/* Edit Trip Modal */}

  {editingTrip && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/20 bg-[#173B3B] p-6 shadow-2xl">

        <div className="mb-6 flex items-center justify-between">

          <div>
            <h2 className="text-xl font-bold text-white">
              Edit Trip Details
            </h2>

            <p className="mt-1 text-xs text-white/50">
              Update your travel information.
            </p>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-label="Close edit form"
            onClick={() => {
              setEditingTrip(null);
              setEditError("");
            }}
            className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
          >
            <X size={19} />
          </Button>

        </div>

        <div className="space-y-4">

          {/* Trip Name */}

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Trip Name
            </label>

            <input
              type="text"
              value={editingTrip.name}
              onChange={(event) =>
                setEditingTrip({
                  ...editingTrip,
                  name: event.target.value,
                })
              }
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-orange-400"
            />
          </div>

          {/* Country */}

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Country
            </label>

            <input
              type="text"
              value={editingTrip.country}
              onChange={(event) =>
                setEditingTrip({
                  ...editingTrip,
                  country: event.target.value,
                })
              }
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-orange-400"
            />
          </div>

          {/* Start Date */}

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Start Date
            </label>

            <input
              type="text"
              value={editingTrip.startDate}
              placeholder="e.g. 18 Nov 2026"
              onChange={(event) =>
                setEditingTrip({
                  ...editingTrip,
                  startDate: event.target.value,
                })
              }
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-orange-400"
            />
          </div>

          {/* Duration */}

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Duration
            </label>

            <input
              type="text"
              value={editingTrip.duration}
              onChange={(event) =>
                setEditingTrip({
                  ...editingTrip,
                  duration: event.target.value,
                })
              }
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-orange-400"
            />
          </div>

          {/* Travellers */}

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Number of Travellers
            </label>

            <input
              type="number"
              min="1"
              value={editingTrip.travelers}
              onChange={(event) =>
                setEditingTrip({
                  ...editingTrip,
                  travelers: Number(event.target.value),
                })
              }
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-orange-400"
            />
          </div>

          {/* Budget */}

          <div>
            <label className="mb-2 block text-sm text-white/70">
              Estimated Budget (₹)
            </label>

            <input
              type="number"
              min="0"
              value={editingTrip.budget}
              onChange={(event) =>
                setEditingTrip({
                  ...editingTrip,
                  budget: Number(event.target.value),
                })
              }
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-orange-400"
            />
          </div>
          {/* Original Budget Limit */}

            <div>
              <label className="mb-2 block text-sm text-white/70">
                Your Total Budget (₹)
              </label>

              <input
                type="number"
                min="0"
                value={editingTrip.budgetLimit ?? ""}
                onChange={(event) =>
                  setEditingTrip({
                    ...editingTrip,
                    budgetLimit:
                      event.target.value === ""
                        ? undefined
                        : Number(event.target.value),
                  })
                }
                placeholder="Enter your original budget"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-orange-400"
              />
            </div>

        </div>

        {/* Validation Error */}

        {editError && (
          <p className="mt-4 text-sm text-red-300" role="alert">
            {editError}
          </p>
        )}

        {/* Action Buttons */}

        <div className="mt-7 flex gap-3">

          <button
            type="button"
            onClick={() => {
              setEditingTrip(null);
              setEditError("");
            }}
            className="flex-1 rounded-xl border border-white/20 py-3 text-sm text-white/70 hover:bg-white/10"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={saveTripEdits}
            className="flex-1 rounded-xl bg-orange-500 py-3 text-sm font-semibold text-white transition hover:bg-orange-400"
          >
            Save Changes
          </button>

        </div>

      </div>

    </div>
  )}  
  {/* Delete Confirmation Modal */}

  {tripToDelete !== null && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

      <div className="w-full max-w-md rounded-3xl border border-white/20 bg-[#173B3B] p-7 shadow-2xl">

      {/* Delete Icon */}

      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-500/15 text-red-400">
        <X size={26} />
      </div>

      {/* Heading */}

      <h2 className="mt-5 text-center text-xl font-bold text-white">
        Delete this trip?
      </h2>

      <p className="mt-3 text-center text-sm leading-6 text-white/60">
        Are you sure you want to remove this saved trip?
        This action cannot be undone.
      </p>

      {/* Action Buttons */}

      <div className="mt-7 flex gap-3">

        {/* Cancel */}

        <Button
          type="button"
          variant="danger"
          size="sm"
          onClick={() => setTripToDelete(null)}
          className="flex-1 rounded-xl border border-white/20 py-3 text-sm text-white/70 hover:bg-white/10"
        >
          Cancel
        </Button>

        {/* Confirm Delete */}

        <button
          type="button"
          onClick={confirmRemoveSavedTrip}
          className="flex-1 rounded-xl bg-red-500 py-3 text-sm font-semibold text-white transition hover:bg-red-400"
        >
          Delete Trip
        </button>

      </div>

    </div>

  </div>
)}

    </div>
  );
}

export default MyTrips;