import { useEffect, useState, type FormEvent } from "react";

import {
  UserRound,
  Mail,
  CalendarDays,
  Plane,
  CheckCircle2,
  MapPin,
  Pencil,
  Save,
  X,
  Heart,
} from "lucide-react";

import Card from "../components/ui/Card";

import { useAuth } from "../context/AuthContext";

import {
  getCurrentUser,
  type AuthUser,
} from "../services/auth.service";

import { fetchTrips } from "../services/trip.service";

import api from "../services/api";

function Profile() {
  const { user, updateProfile } = useAuth();

  const [profile, setProfile] = useState<AuthUser | null>(user);
  const [isEditingName, setIsEditingName] = useState(false);
    const [editedName, setEditedName] = useState(user?.name ?? "");
    const [isSavingName, setIsSavingName] = useState(false);
    const [saveMessage, setSaveMessage] = useState("");

  const [totalTrips, setTotalTrips] = useState(0);
  const [completedTrips, setCompletedTrips] = useState(0);

  const [favoriteCount, setFavoriteCount] = useState(0);
  const [favoriteError, setFavoriteError] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [tripError, setTripError] = useState("");

  // Fetch profile and trip information
  useEffect(() => {
    let isActive = true;

    async function loadProfile() {
      try {
        // Retrieve profile from backend
        const response = await getCurrentUser();

        if (isActive) {
          setProfile(response.user);
          setEditedName(response.user.name);
        }
      } catch (error) {
        console.error("Unable to load profile:", error);

        if (isActive) {
          setProfileError("Unable to retrieve your profile information.");
        }
      }

      try {
        // Retrieve logged-in user's trips
        const trips = await fetchTrips();

        if (isActive) {
          setTotalTrips(trips.length);

          setCompletedTrips(
            trips.filter(
              (trip) => trip.status === "COMPLETED"
            ).length
          );
        }
      } catch (error) {
        console.error("Unable to load profile trips:", error);

        if (isActive) {
          setTripError("Unable to load your trip statistics.");
        }
      }

      // Retrieve user's favorite destinations
        try {
        const response = await api.get("/favorites");

        const payload: unknown = response.data;

        let favorites: unknown[] = [];

        if (Array.isArray(payload)) {
            favorites = payload;
        } else if (payload && typeof payload === "object") {
            const data = payload as Record<string, unknown>;

            if (Array.isArray(data.favorites)) {
            favorites = data.favorites;
            } else if (Array.isArray(data.data)) {
            favorites = data.data;
            }
        }

        if (isActive) {
            setFavoriteCount(favorites.length);
        }
        } catch (error) {
        console.error("Unable to load favorite destinations:", error);

        if (isActive) {
            setFavoriteError("Unable to load favorite destinations.");
        }
        }

      if (isActive) {
        setIsLoading(false);
      }
    }

    loadProfile();

    return () => {
      isActive = false;
    };
  }, []);

  const joinedDate = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

    // Save updated profile name
    const handleSaveName = async (
    event: FormEvent<HTMLFormElement>
    ) => {
    event.preventDefault();

    const trimmedName = editedName.trim();

    if (trimmedName.length < 2 || trimmedName.length > 60) {
        setSaveMessage("Name must contain between 2 and 60 characters.");
        return;
    }

    try {
        setIsSavingName(true);
        setSaveMessage("");

        const updatedUser = await updateProfile(trimmedName);

        setProfile(updatedUser);
        setEditedName(updatedUser.name);
        setIsEditingName(false);

        setSaveMessage("Profile updated successfully!");
    } catch (error) {
        console.error("Profile update failed:", error);
        setSaveMessage("Unable to update profile. Please try again.");
    } finally {
        setIsSavingName(false);
    }
    };

    // Cancel name editing
    const cancelNameEditing = () => {
    setEditedName(profile?.name ?? "");
    setIsEditingName(false);
    setSaveMessage("");
    };

  return (
    <section className="p-5 text-white md:p-8">

      {/* Page Heading */}

      <div className="mb-8">

        <p className="text-xs font-semibold tracking-[0.2em] text-orange-400">
          YOUR ACCOUNT
        </p>

        <h1 className="mt-2 text-3xl font-bold">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-white/60">
          Manage your personal information and travel activity.
        </p>

      </div>

      {profileError && (
        <p className="mb-5 text-sm text-red-400" role="alert">
          {profileError}
        </p>
      )}

      {/* Profile Information */}

      <Card
        variant="glass"
        padding="md"
        className="mb-6"
      >

        <div className="flex flex-col items-center gap-5 sm:flex-row">

          {/* Profile Avatar */}

          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-orange-400/50 bg-white/10">

            <UserRound size={45} className="text-orange-400" />

          </div>

          {/* User Information */}

          <div className="w-full text-center sm:text-left">

  {isEditingName ? (

    <form onSubmit={handleSaveName}>

      <label className="mb-2 block text-xs text-white/60">
        Edit Your Name
      </label>

      <input
        type="text"
        value={editedName}
        onChange={(event) => setEditedName(event.target.value)}
        maxLength={60}
        required
        minLength={2}
        className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white outline-none focus:border-orange-400"
      />

      <div className="mt-3 flex justify-center gap-2 sm:justify-start">

        <button
          type="submit"
          disabled={isSavingName}
          className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
        >
          <Save size={16} />
          {isSavingName ? "Saving..." : "Save Changes"}
        </button>

        <button
          type="button"
          onClick={cancelNameEditing}
          disabled={isSavingName}
          className="flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2 text-sm"
        >
          <X size={16} />
          Cancel
        </button>

      </div>

    </form>

  ) : (

    <>

      <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">

        <h2 className="text-2xl font-bold">
          {profile?.name || "Traveler"}
        </h2>

        <button
          type="button"
          onClick={() => {
            setEditedName(profile?.name ?? "");
            setIsEditingName(true);
            setSaveMessage("");
          }}
          className="rounded-lg border border-white/20 p-2 text-orange-400 transition hover:bg-white/10"
          aria-label="Edit profile name"
        >
          <Pencil size={15} />
        </button>

      </div>

      <p className="mt-2 text-sm text-white/60">
        TripSync Member
      </p>

      <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-orange-500/15 px-4 py-2 text-xs text-orange-300">
        <CheckCircle2 size={14} />
        Registered Account
      </p>

    </>

        )}

                {saveMessage && (
                <p
                    className="mt-3 text-xs text-orange-300"
                    role="status"
                >
                    {saveMessage}
                </p>
                )}

                </div>

                </div>

            </Card>

      {/* Personal Information */}

      <Card
        variant="glass"
        padding="md"
        className="mb-6"
      >

        <h2 className="mb-6 text-lg font-semibold">
          Personal Information
        </h2>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

          <div className="flex items-start gap-3">

            <div className="rounded-xl bg-orange-500/15 p-3 text-orange-400">
              <UserRound size={19} />
            </div>

            <div>
              <p className="text-xs text-white/50">
                Full Name
              </p>

              <p className="mt-1 font-medium">
                {profile?.name || "Not available"}
              </p>
            </div>

          </div>

          <div className="flex items-start gap-3">

            <div className="rounded-xl bg-orange-500/15 p-3 text-orange-400">
              <Mail size={19} />
            </div>

            <div>
              <p className="text-xs text-white/50">
                Email Address
              </p>

              <p className="mt-1 break-all font-medium">
                {profile?.email || "Not available"}
              </p>
            </div>

          </div>

          <div className="flex items-start gap-3">

            <div className="rounded-xl bg-orange-500/15 p-3 text-orange-400">
              <CalendarDays size={19} />
            </div>

            <div>
              <p className="text-xs text-white/50">
                Member Since
              </p>

              <p className="mt-1 font-medium">
                {joinedDate}
              </p>
            </div>

          </div>

          <div className="flex items-start gap-3">

            <div className="rounded-xl bg-orange-500/15 p-3 text-orange-400">
              <MapPin size={19} />
            </div>

            <div>
              <p className="text-xs text-white/50">
                Account Status
              </p>

              <p className="mt-1 font-medium text-green-400">
                Active
              </p>
            </div>

          </div>

        </div>

      </Card>

      {/* Travel Statistics */}

      <div className="mb-5">

        <h2 className="text-lg font-semibold">
          Your Travel Activity
        </h2>

        <p className="mt-1 text-xs text-white/50">
          Statistics based on your saved trips.
        </p>

      </div>

      {isLoading ? (

        <p className="py-8 text-center text-sm text-white/60">
          Loading travel statistics...
        </p>

      ) : (

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

          <Card variant="glass" padding="md">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-white/60">
                  Total Trips
                </p>

                <p className="mt-2 text-3xl font-bold">
                  {tripError ? "—" : totalTrips}
                </p>
              </div>

              <Plane size={30} className="text-orange-400" />

            </div>

          </Card>

          <Card variant="glass" padding="md">

            <div className="flex items-center justify-between">

              <div>
                <p className="text-sm text-white/60">
                  Completed Trips
                </p>

                <p className="mt-2 text-3xl font-bold">
                  {tripError ? "—" : completedTrips}
                </p>
              </div>

              <CheckCircle2 size={30} className="text-green-400" />

            </div>

          </Card>

          <Card variant="glass" padding="md">
            <div className="flex items-center justify-between">
                <div>
                <p className="text-sm text-white/60">
                    Favorite Destinations
                </p>

                <p className="mt-2 text-3xl font-bold">
                    {favoriteError ? "—" : favoriteCount}
                </p>
                </div>

                <Heart
                size={30}
                className="text-orange-400"
                />
            </div>
            </Card>

        </div>

      )}

      {tripError && (
        <p className="mt-3 text-sm text-red-400" role="alert">
          {tripError}
        </p>
      )}

    </section>
  );
}

export default Profile;