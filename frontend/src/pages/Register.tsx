import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import axios from "axios";
import {
  Mountain,
  User,
  Mail,
  Lock,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setIsSubmitting(true);

    try {
      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      navigate("/", { replace: true });

    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setError(
          error.response?.data?.message ||
          "Unable to create your account. Please try again."
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">

      <div className="w-full max-w-md rounded-3xl border border-white/20 bg-[#173B3B]/70 p-8 shadow-2xl backdrop-blur-xl sm:p-10">

        {/* Logo */}

        <div className="mb-7 text-center">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500">
            <Mountain size={30} className="text-white" />
          </div>

          <h1 className="mt-5 text-3xl font-bold text-white">
            Create Account
          </h1>

          <p className="mt-2 text-sm text-white/60">
            Join TripSync and start planning your next adventure.
          </p>

        </div>

        {/* Registration Form */}

        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Name */}

          <div>

            <label className="mb-2 block text-sm font-medium text-white/80">
              Full Name
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3">

              <User size={18} className="text-orange-400" />

              <input
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter your full name"
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40"
              />

            </div>

          </div>

          {/* Email */}

          <div>

            <label className="mb-2 block text-sm font-medium text-white/80">
              Email Address
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3">

              <Mail size={18} className="text-orange-400" />

              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40"
              />

            </div>

          </div>

          {/* Password */}

          <div>

            <label className="mb-2 block text-sm font-medium text-white/80">
              Password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3">

              <Lock size={18} className="text-orange-400" />

              <input
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Create a password"
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40"
              />

            </div>

          </div>

          {/* Confirm Password */}

          <div>

            <label className="mb-2 block text-sm font-medium text-white/80">
              Confirm Password
            </label>

            <div className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3">

              <Lock size={18} className="text-orange-400" />

              <input
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Confirm your password"
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/40"
              />

            </div>

          </div>

          {/* Error Message */}

          {error && (
            <div className="rounded-xl border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-300">
              {error}
            </div>
          )}

          {/* Register Button */}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Creating Account..." : "Create Account"}

            {!isSubmitting && <ArrowRight size={18} />}
          </button>

        </form>

        {/* Login Link */}

        <p className="mt-6 text-center text-sm text-white/60">

          Already have an account?{" "}

          <Link
            to="/login"
            className="font-semibold text-orange-400 transition hover:text-orange-300"
          >
            Sign In
          </Link>

        </p>

      </div>

    </div>
  );
}

export default Register;