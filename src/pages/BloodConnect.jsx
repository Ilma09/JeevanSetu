
import React, { useCallback, useEffect, useState } from 'react';
import {
  Droplets,
  Phone,
  MapPinned,
  HeartHandshake,
  X,
  Users,
  Plus,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  UserRound
} from 'lucide-react';

import SectionHeader from '../components/common/SectionHeader.jsx';
import { apiRequest } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const groups = ['All', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

const bloodGroups = groups.slice(1);

const initialDonorForm = {
  bloodGroup: 'O+',
  phone: '',
  city: '',
  district: '',
  state: ''
};

const initialRequestForm = {
  bloodGroup: 'O+',
  units: 1,
  hospitalName: '',
  city: '',
  district: '',
  state: '',
  neededBy: '',
  contactPhone: '',
  notes: ''
};

function formatDate(date) {
  if (!date) return 'Not specified';

  return new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

function StatusBadge({ status, verified }) {
  const styles = {
    OPEN: 'bg-amber-50 text-amber-700',
    FULFILLED: 'bg-teal-50 text-teal-700',
    CANCELLED: 'bg-gray-100 text-gray-600'
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${styles[status] || styles.OPEN}`}>
        {status}
      </span>

      {verified ? (
        <span className="flex items-center gap-1 rounded-full bg-teal-50 px-2 py-1 text-[10px] font-semibold text-teal-700">
          <ShieldCheck size={11} /> Verified
        </span>
      ) : (
        <span className="rounded-full bg-gray-100 px-2 py-1 text-[10px] font-semibold text-gray-600">
          Not verified
        </span>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="text-xs font-medium text-ink/60">{label}</label>
      {children}
    </div>
  );
}

export default function BloodConnect() {
  const { user, loading: authLoading } = useAuth();

  const [requests, setRequests] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [donor, setDonor] = useState(null);

  const [group, setGroup] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState('donor');

  const [donorForm, setDonorForm] = useState(initialDonorForm);
  const [requestForm, setRequestForm] = useState(initialRequestForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [requestDetails, setRequestDetails] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const query = new URLSearchParams();

      if (group !== 'All') {
        query.set('bloodGroup', group);
      }

      const publicPath = `/blood/requests${query.toString() ? `?${query}` : ''}`;

      const publicResult = await apiRequest(publicPath);
      setRequests(publicResult.requests || []);

      if (user) {
        const results = await Promise.allSettled([
          apiRequest('/blood/my-requests'),
          apiRequest('/blood/donor')
        ]);

        if (results[0].status === 'fulfilled') {
          setMyRequests(results[0].value.requests || []);
        } else {
          setMyRequests([]);
        }

        if (results[1].status === 'fulfilled') {
          const profile = results[1].value.donor || null;
          setDonor(profile);

          if (profile) {
            setDonorForm({
              bloodGroup: profile.bloodGroup,
              phone: profile.phone,
              city: profile.city,
              district: profile.district,
              state: profile.state
            });
          } else {
            setDonorForm({
              ...initialDonorForm,
              phone: user.phone || '',
              district: user.district || '',
              state: user.state || ''
            });
          }
        } else {
          setDonor(null);
        }
      } else {
        setMyRequests([]);
        setDonor(null);
      }
    } catch (err) {
      setError(err.message || 'Unable to load blood requests.');
    } finally {
      setLoading(false);
    }
  }, [group, user?.id]);

  useEffect(() => {
    if (!authLoading) {
      loadData();
    }
  }, [authLoading, loadData]);

  function openModal(type) {
    setFormType(type);
    setNotice('');
    setError('');

    if (type === 'request' && user) {
      setRequestForm((previous) => ({
        ...previous,
        contactPhone: user.phone || previous.contactPhone,
        district: user.district || previous.district,
        state: user.state || previous.state
      }));
    }

    setShowForm(true);
  }

  function closeModal() {
    if (saving) return;
    setShowForm(false);
  }

  async function submitDonor(e) {
    e.preventDefault();

    if (!user) {
      setError('Please sign in to register as a donor.');
      return;
    }

    setSaving(true);
    setError('');
    setNotice('');

    try {
      const result = await apiRequest('/blood/donor', {
        method: 'PUT',
        body: JSON.stringify(donorForm)
      });

      setDonor(result.donor);
      setNotice('Your donor profile has been saved successfully.');
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.message || 'Unable to save donor profile.');
    } finally {
      setSaving(false);
    }
  }

  async function submitRequest(e) {
    e.preventDefault();

    if (!user) {
      setError('Please sign in to create a blood request.');
      return;
    }

    setSaving(true);
    setError('');
    setNotice('');

    try {
      const payload = {
        ...requestForm,
        units: Number(requestForm.units),
        neededBy: new Date(requestForm.neededBy).toISOString()
      };

      const result = await apiRequest('/blood/requests', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      setNotice('Blood request created successfully. It is awaiting verification.');
      setRequestForm({
        ...initialRequestForm,
        contactPhone: user.phone || '',
        district: user.district || '',
        state: user.state || ''
      });

      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.message || 'Unable to create blood request.');
    } finally {
      setSaving(false);
    }
  }

  async function updateAvailability(isAvailable) {
    setError('');
    setNotice('');

    try {
      const result = await apiRequest('/blood/donor/availability', {
        method: 'PATCH',
        body: JSON.stringify({ isAvailable })
      });

      setDonor(result.donor);
      setNotice('Your donor availability has been updated.');
    } catch (err) {
      setError(err.message || 'Unable to update availability.');
    }
  }

  async function updateRequestStatus(id, status) {
    setError('');
    setNotice('');

    try {
      await apiRequest(`/blood/requests/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });

      setNotice('Request status updated successfully.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Unable to update request status.');
    }
  }

  const myRequestIds = new Set(myRequests.map((item) => item.id));

  const filteredRequests = requests.filter((request) => {
    return group === 'All' || request.bloodGroup === group;
  });

  return (
    <div className="mx-auto max-w-6xl">
      <SectionHeader
        title="BloodConnect"
        subtitle="Connect blood donors with people who need blood."
        action={
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => openModal('request')}
              className="btn-secondary"
            >
              <Plus size={16} /> Request blood
            </button>

            <button
              onClick={() => openModal('donor')}
              className="btn-primary"
            >
              <HeartHandshake size={16} />
              {donor ? 'Update donor profile' : 'Become a donor'}
            </button>
          </div>
        }
      />

      {!user && !authLoading && (
        <div className="card mb-5 flex items-start gap-3 border border-amber-100 bg-amber-50/50 p-4">
          <UserRound className="mt-0.5 text-amber-600" size={20} />
          <div>
            <p className="text-sm font-semibold text-ink">Sign in to participate</p>
            <p className="mt-1 text-xs text-ink/60">
              You can browse requests publicly. Sign in to register as a donor,
              create requests and manage your activity.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {notice && (
        <div className="mb-4 flex items-start gap-2 rounded-xl border border-teal-100 bg-teal-50 p-3 text-sm text-teal-700">
          <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
          <p>{notice}</p>
        </div>
      )}

      {/* Real database statistics */}
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="card p-4 text-center">
          <p className="font-display text-xl font-bold text-teal-600">
            {requests.length}
          </p>
          <p className="text-[11px] text-ink/50">Open requests loaded</p>
        </div>

        <div className="card p-4 text-center">
          <p className="font-display text-xl font-bold text-teal-600">
            {myRequests.length}
          </p>
          <p className="text-[11px] text-ink/50">Your requests</p>
        </div>

        <div className="card p-4 text-center">
          <p className="font-display text-xl font-bold text-teal-600">
            {donor ? 'Registered' : 'Not registered'}
          </p>
          <p className="text-[11px] text-ink/50">Your donor profile</p>
        </div>

        <div className="card p-4 text-center">
          <p className="font-display text-xl font-bold text-teal-600">
            {myRequests.filter((item) => item.status === 'FULFILLED').length}
          </p>
          <p className="text-[11px] text-ink/50">Your fulfilled requests</p>
        </div>
      </div>

      {/* Donor profile */}
      {user && donor && (
        <div className="card mb-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-red-50 text-red-600">
              <Droplets size={23} />
            </span>

            <div>
              <p className="text-sm font-semibold text-ink">
                Your donor profile · {donor.bloodGroup}
              </p>
              <p className="text-xs text-ink/50">
                {donor.city}, {donor.district}, {donor.state}
              </p>
              <p className="mt-1 text-[11px] text-ink/50">
                {donor.isVerified ? 'Verified donor' : 'Verification pending'}
              </p>
            </div>
          </div>

          <button
            onClick={() => updateAvailability(!donor.isAvailable)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold ${
              donor.isAvailable
                ? 'bg-teal-50 text-teal-700'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {donor.isAvailable ? 'Available for donation' : 'Currently unavailable'}
          </button>
        </div>
      )}

      {/* Blood group filter */}
      <div className="mb-5 flex gap-2 overflow-x-auto no-scrollbar">
        {groups.map((g) => (
          <button
            key={g}
            onClick={() => setGroup(g)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              group === g
                ? 'border-red-500 bg-red-500 text-white'
                : 'border-teal-100 bg-white text-ink/60 hover:bg-teal-50'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-ink">
          Blood requests
        </h3>

        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs font-semibold text-teal-700"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="card py-12 text-center text-sm text-ink/50">
          Loading blood requests...
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="card py-12 text-center">
          <Droplets size={32} className="mx-auto mb-3 text-ink/20" />
          <p className="text-sm font-semibold text-ink">
            No open requests found
          </p>
          <p className="mt-1 text-xs text-ink/50">
            There are currently no open requests for this blood group.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredRequests.map((request) => {
            const isMine = myRequestIds.has(request.id);

            return (
              <div key={request.id} className="card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-red-50 font-display text-sm font-extrabold text-red-600">
                      {request.bloodGroup}
                    </span>

                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {request.hospitalName}
                      </p>
                      <p className="text-xs text-ink/50">
                        {request.units} {request.units === 1 ? 'unit' : 'units'} needed
                      </p>
                    </div>
                  </div>

                  <StatusBadge
                    status={request.status}
                    verified={request.isVerified}
                  />
                </div>

                <div className="mt-4 space-y-2 text-xs text-ink/55">
                  <p className="flex items-center gap-2">
                    <MapPinned size={14} className="text-teal-500" />
                    {request.city}, {request.district}, {request.state}
                  </p>

                  <p className="flex items-center gap-2">
                    <CalendarDays size={14} className="text-teal-500" />
                    Needed by: {formatDate(request.neededBy)}
                  </p>

                  <p className="flex items-center gap-2">
                    <Clock size={14} className="text-teal-500" />
                    Posted: {formatDate(request.createdAt)}
                  </p>
                </div>

                {request.notes && (
                  <p className="mt-3 rounded-lg bg-gray-50 p-3 text-xs text-ink/60">
                    {request.notes}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3">
                  <span className="text-[11px] text-ink/40">
                    {isMine ? 'Created by you' : 'Contact details are private'}
                  </span>

                  <button
                    onClick={() => setRequestDetails(request)}
                    className="btn-secondary text-xs"
                  >
                    View details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Your requests */}
      {user && (
        <section className="mt-9">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-ink">
              Your blood requests
            </h3>
            <p className="mt-1 text-xs text-ink/50">
              Manage the requests you have created.
            </p>
          </div>

          {myRequests.length === 0 ? (
            <div className="card p-6 text-center">
              <p className="text-sm text-ink/50">
                You haven't created any blood requests yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {myRequests.map((request) => (
                <div
                  key={request.id}
                  className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {request.bloodGroup} · {request.hospitalName}
                    </p>
                    <p className="mt-1 text-xs text-ink/50">
                      {request.units} units · {request.city}, {request.district}
                    </p>
                    <div className="mt-2">
                      <StatusBadge
                        status={request.status}
                        verified={request.isVerified}
                      />
                    </div>
                  </div>

                  {request.status === 'OPEN' && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => updateRequestStatus(request.id, 'FULFILLED')}
                        className="rounded-lg bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-700"
                      >
                        Mark fulfilled
                      </button>

                      <button
                        onClick={() => updateRequestStatus(request.id, 'CANCELLED')}
                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Request details modal */}
      {requestDetails && (
        <div className="fixed inset-0 z-50 grid place-items-end bg-ink/40 p-0 sm:place-items-center sm:p-4">
          <div className="w-full max-w-md rounded-t-2xl bg-white p-6 shadow-pop sm:rounded-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-ink">
                Request details
              </h3>

              <button
                onClick={() => setRequestDetails(null)}
                className="text-ink/40 hover:text-ink"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <p><strong>Blood group:</strong> {requestDetails.bloodGroup}</p>
              <p><strong>Units:</strong> {requestDetails.units}</p>
              <p><strong>Hospital:</strong> {requestDetails.hospitalName}</p>
              <p><strong>City:</strong> {requestDetails.city}</p>
              <p><strong>District:</strong> {requestDetails.district}</p>
              <p><strong>State:</strong> {requestDetails.state}</p>
              <p><strong>Required by:</strong> {formatDate(requestDetails.neededBy)}</p>
              <p><strong>Status:</strong> {requestDetails.status}</p>

              {requestDetails.notes && (
                <p><strong>Additional notes:</strong> {requestDetails.notes}</p>
              )}
            </div>

            <p className="mt-5 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
              For privacy, requester phone numbers are not displayed publicly.
              Contact the hospital through its official contact channels.
            </p>

            <button
              onClick={() => setRequestDetails(null)}
              className="btn-primary mt-4 w-full"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Registration and request modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 grid place-items-end overflow-y-auto bg-ink/40 p-0 sm:place-items-center sm:p-4">
          <div className="my-auto max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-6 shadow-pop sm:rounded-2xl animate-rise-in">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-ink">
                  {formType === 'donor' ? 'Donor registration' : 'Create blood request'}
                </h3>
                <p className="mt-1 text-xs text-ink/50">
                  Your information will be saved to your account.
                </p>
              </div>

              <button onClick={closeModal} className="text-ink/40 hover:text-ink">
                <X size={20} />
              </button>
            </div>

            {!user ? (
              <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                Please sign in before using this feature.
              </div>
            ) : formType === 'donor' ? (
              <form onSubmit={submitDonor} className="space-y-3">
                <Field label="Blood group">
                  <select
                    className="input mt-1"
                    value={donorForm.bloodGroup}
                    onChange={(e) => setDonorForm({ ...donorForm, bloodGroup: e.target.value })}
                    required
                  >
                    {bloodGroups.map((g) => <option key={g}>{g}</option>)}
                  </select>
                </Field>

                <Field label="Phone number">
                  <input
                    className="input mt-1"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="10-digit mobile number"
                    value={donorForm.phone}
                    onChange={(e) => setDonorForm({ ...donorForm, phone: e.target.value })}
                    required
                  />
                </Field>

                <Field label="City">
                  <input
                    className="input mt-1"
                    value={donorForm.city}
                    onChange={(e) => setDonorForm({ ...donorForm, city: e.target.value })}
                    required
                  />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="District">
                    <input
                      className="input mt-1"
                      value={donorForm.district}
                      onChange={(e) => setDonorForm({ ...donorForm, district: e.target.value })}
                      required
                    />
                  </Field>

                  <Field label="State">
                    <input
                      className="input mt-1"
                      value={donorForm.state}
                      onChange={(e) => setDonorForm({ ...donorForm, state: e.target.value })}
                      required
                    />
                  </Field>
                </div>

                <p className="rounded-lg bg-teal-50 p-3 text-xs text-teal-700">
                  Your donor profile will initially be marked as unverified.
                  Please only register if you meet the applicable blood donation requirements.
                </p>

                <button disabled={saving} type="submit" className="btn-primary w-full">
                  {saving ? 'Saving...' : 'Save donor profile'}
                </button>
              </form>
            ) : (
              <form onSubmit={submitRequest} className="space-y-3">
                <Field label="Required blood group">
                  <select
                    className="input mt-1"
                    value={requestForm.bloodGroup}
                    onChange={(e) => setRequestForm({ ...requestForm, bloodGroup: e.target.value })}
                    required
                  >
                    {bloodGroups.map((g) => <option key={g}>{g}</option>)}
                  </select>
                </Field>

                <Field label="Units required">
                  <input
                    className="input mt-1"
                    type="number"
                    min="1"
                    max="20"
                    value={requestForm.units}
                    onChange={(e) => setRequestForm({ ...requestForm, units: e.target.value })}
                    required
                  />
                </Field>

                <Field label="Hospital name">
                  <input
                    className="input mt-1"
                    value={requestForm.hospitalName}
                    onChange={(e) => setRequestForm({ ...requestForm, hospitalName: e.target.value })}
                    required
                  />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="City">
                    <input
                      className="input mt-1"
                      value={requestForm.city}
                      onChange={(e) => setRequestForm({ ...requestForm, city: e.target.value })}
                      required
                    />
                  </Field>

                  <Field label="District">
                    <input
                      className="input mt-1"
                      value={requestForm.district}
                      onChange={(e) => setRequestForm({ ...requestForm, district: e.target.value })}
                      required
                    />
                  </Field>
                </div>

                <Field label="State">
                  <input
                    className="input mt-1"
                    value={requestForm.state}
                    onChange={(e) => setRequestForm({ ...requestForm, state: e.target.value })}
                    required
                  />
                </Field>

                <Field label="Required by">
                  <input
                    className="input mt-1"
                    type="datetime-local"
                    min={new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)}
                    value={requestForm.neededBy}
                    onChange={(e) => setRequestForm({ ...requestForm, neededBy: e.target.value })}
                    required
                  />
                </Field>

                <Field label="Contact phone number">
                  <input
                    className="input mt-1"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={requestForm.contactPhone}
                    onChange={(e) => setRequestForm({ ...requestForm, contactPhone: e.target.value })}
                    required
                  />
                </Field>

                <Field label="Additional information (optional)">
                  <textarea
                    className="input mt-1 min-h-20"
                    maxLength={1000}
                    value={requestForm.notes}
                    onChange={(e) => setRequestForm({ ...requestForm, notes: e.target.value })}
                    placeholder="Any additional information about the requirement..."
                  />
                </Field>

                <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                  New requests are not automatically verified. Please ensure
                  the hospital and requirement details are accurate.
                </p>

                <button disabled={saving} type="submit" className="btn-primary w-full">
                  {saving ? 'Submitting...' : 'Submit blood request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
