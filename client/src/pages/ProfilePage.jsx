import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, MapPin, Plus, Trash2, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage, INDIAN_STATES } from "../utils/formatters";

const EMPTY_NEW_ADDRESS = {
  name: "",
  phone: "",
  addressLine: "",
  city: "",
  state: "",
  pincode: "",
  isDefault: false,
};

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState("");
  const [newAddress, setNewAddress] = useState(EMPTY_NEW_ADDRESS);
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.name) {
      setName(user.name);
    }
  }, [user]);

  const handleSaveName = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      await updateProfile({ name: name.trim() });
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err, "Could not update profile."));
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);

    try {
      const existing = user?.addresses || [];
      const updated = newAddress.isDefault
        ? [...existing.map((a) => ({ ...a, isDefault: false })), newAddress]
        : [...existing, newAddress];

      await updateProfile({ addresses: updated });
      setNewAddress(EMPTY_NEW_ADDRESS);
      setShowAddForm(false);
      setMessage("Shipping address added.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save address."));
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveAddress = async (idxToRemove) => {
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const updated = (user?.addresses || []).filter((_, idx) => idx !== idxToRemove);
      await updateProfile({ addresses: updated });
      setMessage("Address removed.");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to remove address."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        My Profile
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Manage your account details and saved Indian delivery addresses.
      </p>

      {message && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {message}
        </div>
      )}

      {error && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {/* Account Details */}
        <form
          onSubmit={handleSaveName}
          className="h-fit rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
        >
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
            <User className="h-5 w-5 text-emerald-700" />
            Account Information
          </h2>

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ""}
                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-100 px-3.5 py-2.5 text-sm text-slate-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Account Role
              </label>
              <span className="mt-1.5 inline-block rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-slate-700 uppercase">
                {user?.role}
              </span>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Changes
            </button>
          </div>
        </form>

        {/* Saved Addresses */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <MapPin className="h-5 w-5 text-emerald-700" />
              Saved Addresses
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              <Plus className="h-3.5 w-3.5" />
              {showAddForm ? "Cancel" : "Add New"}
            </button>
          </div>

          {showAddForm && (
            <form
              onSubmit={handleAddAddress}
              className="mt-4 space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-4"
            >
              <input
                type="text"
                required
                placeholder="Recipient Name"
                value={newAddress.name}
                onChange={(e) => setNewAddress((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm"
              />
              <input
                type="tel"
                required
                maxLength={10}
                placeholder="10-digit Mobile Number"
                value={newAddress.phone}
                onChange={(e) => setNewAddress((p) => ({ ...p, phone: e.target.value }))}
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Address Line"
                value={newAddress.addressLine}
                onChange={(e) =>
                  setNewAddress((p) => ({ ...p, addressLine: e.target.value }))
                }
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))}
                  className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="6-digit Pincode"
                  value={newAddress.pincode}
                  onChange={(e) =>
                    setNewAddress((p) => ({ ...p, pincode: e.target.value }))
                  }
                  className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <select
                required
                value={newAddress.state}
                onChange={(e) => setNewAddress((p) => ({ ...p, state: e.target.value }))}
                className="w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm"
              >
                <option value="">Select State / UT</option>
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={newAddress.isDefault}
                  onChange={(e) =>
                    setNewAddress((p) => ({ ...p, isDefault: e.target.checked }))
                  }
                />
                Set as default checkout address
              </label>
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-lg bg-emerald-700 py-2 text-xs font-bold text-white hover:bg-emerald-800"
              >
                Save Address
              </button>
            </form>
          )}

          <div className="mt-4 space-y-3">
            {!user?.addresses?.length ? (
              <p className="text-sm text-slate-500">No saved addresses yet.</p>
            ) : (
              user.addresses.map((addr, idx) => (
                <div
                  key={addr._id || idx}
                  className="flex items-start justify-between gap-3 rounded-xl border border-stone-200 p-3.5 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900">{addr.name}</p>
                      {addr.isDefault && (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-slate-600">{addr.addressLine}</p>
                    <p className="text-slate-600">
                      {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <p className="mt-1 font-medium text-slate-700">Ph: {addr.phone}</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove address"
                    onClick={() => handleRemoveAddress(idx)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
