"use client";

import { useEffect, useState } from "react";
import { UserCogIcon } from "lucide-react";

import { useStoreManager } from "@/lib/store-manager/useStoreManager";

export default function ProfilePage() {
  const {
    getProfile,
    updateProfile,
  } = useStoreManager();

  const [profile, setProfile] = useState<{
    id: string;
    name: string;
    email: string;
    store?: { id: string; name: string; status: string } | null;
    image?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
  } | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await getProfile();
        setProfile(data);
      } catch (err) {
        setError("Failed to load profile");
        console.error("Get profile error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [getProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setError(null);
    setSuccess(false);
    try {
      const { data } = await updateProfile({
        name: profile.name,
        image: profile.image,
      });
      // The update response has no store, so keep the one already loaded.
      setProfile({ ...data, store: profile.store });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile");
      console.error("Update profile error:", err);
    }
  };

  if (loading) {
    return <p>Loading profile...</p>;
  }

  if (error && !profile) {
    return <div className="bg-red-100 border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>;
  }

  return (
    <section className="prose max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">
        Profile <UserCogIcon className="inline ml-2 h-4 w-4" />
      </h1>

      {success && (
        <div className="bg-green-100 border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          Profile updated successfully
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow">
        {error && (
          <div className="bg-red-100 border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>
        )}

        {profile && (
          <div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  required
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input
                  type="email"
                  value={profile.email}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500"
                  readOnly
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Store</label>
              <div className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500">
                <span>{profile.store?.name || "—"}</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Image URL</label>
              <input
                type="text"
                value={profile.image || ""}
                onChange={(e) => setProfile({ ...profile, image: e.target.value || null })}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-slate-900 leading-tight focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Optional image URL"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-brand-green text-white py-2 px-4 rounded hover:bg-brand-green-dark mt-4"
            >
              Update Profile
            </button>
          </div>
        )}
      </form>
    </section>
  );
}