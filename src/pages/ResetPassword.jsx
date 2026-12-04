
import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SectionHeader from '../components/common/SectionHeader.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (password.length < 10 || password.length > 128) {
      setError('Password must contain between 10 and 128 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setBusy(true);

    try {
      const response = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to reset password.');
      }

      setMessage(data.message);
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <SectionHeader
        title="Reset your password"
        subtitle="Choose a new password for your JeevanSetu account."
      />

      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        {!token && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            Reset token is missing. Please request a new password reset link.
          </p>
        )}

        <label className="block text-sm">
          New password
          <input
            required
            type="password"
            minLength="10"
            maxLength="128"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-teal-100 p-3"
          />
        </label>

        <label className="block text-sm">
          Confirm new password
          <input
            required
            type="password"
            minLength="10"
            maxLength="128"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-teal-100 p-3"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p role="status" className="rounded-lg bg-teal-50 p-3 text-sm text-teal-800">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || !token || Boolean(message)}
          className="btn-accent w-full justify-center disabled:opacity-60"
        >
          {busy ? 'Updating...' : 'Reset password'}
        </button>

        {message && (
          <Link
            to="/login"
            className="block text-center text-sm font-semibold text-teal-700"
          >
            Return to sign in
          </Link>
        )}
      </form>
    </div>
  );
}
