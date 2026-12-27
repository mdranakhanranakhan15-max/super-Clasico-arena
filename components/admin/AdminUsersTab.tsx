'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  UserPlus,
  ShieldCheck,
  KeyRound,
  Trash2,
  AlertCircle,
  Check,
  X,
} from 'lucide-react';
import { AdminPermissions, AdminUserProfile } from '@/lib/types';

interface AdminUsersTabProps {
  onToast: (message: string, type?: 'success' | 'error') => void;
}

export default function AdminUsersTab({ onToast }: AdminUsersTabProps) {
  const [users, setUsers] = useState<AdminUserProfile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  // Create Staff User Form
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [canEdit, setCanEdit] = useState(true);
  const [canDelete, setCanDelete] = useState(false);
  const [canManualBook, setCanManualBook] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Reset Password Modal/Inline state
  const [resetTarget, setResetTarget] = useState<AdminUserProfile | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/admin/users', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && Array.isArray(data.users)) {
        setUsers(data.users);
      }
    } catch (err) {
      console.warn('Error loading admin users:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (username.trim().length < 3) {
      setFormError('Username must be at least 3 characters.');
      return;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters.');
      return;
    }

    setIsCreating(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim().toLowerCase(),
          password,
          permissions: { canEdit, canDelete, canManualBook },
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success || !data.user) {
        setFormError(data.message || 'Failed to create staff user.');
        setIsCreating(false);
        return;
      }

      setUsers((prev) => [...prev, data.user]);
      setUsername('');
      setPassword('');
      setCanEdit(true);
      setCanDelete(false);
      setCanManualBook(true);
      onToast(`Created staff user "@${data.user.username}"`);
    } catch (err: any) {
      setFormError(err?.message || 'Network error creating user.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleTogglePermission = async (
    target: AdminUserProfile,
    key: keyof AdminPermissions
  ) => {
    if (target.role === 'main_admin') return;
    const nextPermissions: AdminPermissions = {
      ...target.permissions,
      [key]: !target.permissions[key],
    };

    setBusyUserId(target.id);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(target.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissions: nextPermissions }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success && data.user) {
        setUsers((prev) => prev.map((u) => (u.id === target.id ? data.user : u)));
        onToast(`Updated permissions for @${target.username}`);
      } else {
        onToast(data.message || 'Failed to update permissions', 'error');
      }
    } catch (err: any) {
      onToast(err?.message || 'Network error updating permissions', 'error');
    } finally {
      setBusyUserId(null);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (resetPasswordValue.length < 6) {
      onToast('New password must be at least 6 characters.', 'error');
      return;
    }

    setIsResetting(true);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(resetTarget.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: resetPasswordValue }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        onToast(`Password reset for @${resetTarget.username}`);
        setResetTarget(null);
        setResetPasswordValue('');
      } else {
        onToast(data.message || 'Failed to reset password', 'error');
      }
    } catch (err: any) {
      onToast(err?.message || 'Network error resetting password', 'error');
    } finally {
      setIsResetting(false);
    }
  };

  const handleDeleteUser = async (target: AdminUserProfile) => {
    if (target.role === 'main_admin') return;
    if (!confirm(`Permanently delete staff user "@${target.username}"?`)) return;

    setBusyUserId(target.id);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(target.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setUsers((prev) => prev.filter((u) => u.id !== target.id));
        onToast(`Deleted staff user @${target.username}`);
      } else {
        onToast(data.message || 'Failed to delete user', 'error');
      }
    } catch (err: any) {
      onToast(err?.message || 'Network error deleting user', 'error');
    } finally {
      setBusyUserId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-4 sm:p-5 rounded-2xl glass-panel border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-400" />
            <span>Users &amp; Permissions Management</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Create staff accounts, toggle granular permissions, reset passwords, or revoke access.
          </p>
        </div>
        <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold w-fit">
          Main Admin Only • {users.length} {users.length === 1 ? 'Account' : 'Accounts'}
        </span>
      </div>

      {/* Create New Staff User Form */}
      <div className="p-5 sm:p-6 rounded-2xl glass-panel border border-white/10 shadow-xl">
        <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 mb-4">
          <UserPlus className="w-4 h-4 text-emerald-400" />
          <span>Create New Staff User</span>
        </h3>

        <form onSubmit={handleCreateUser} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Username *
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder=""
                required
                minLength={3}
                className="w-full px-4 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Initial Password * (min 6 chars)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                minLength={6}
                className="w-full px-4 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Permission Checkboxes */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-300">
              Staff Permissions
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 hover:border-emerald-500/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={canEdit}
                  onChange={(e) => setCanEdit(e.target.checked)}
                  className="mt-0.5 rounded accent-emerald-500 w-4 h-4"
                />
                <div>
                  <span className="block text-xs font-bold text-white">Can Edit</span>
                  <span className="block text-[11px] text-slate-400">
                    Approve &amp; reject bookings
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 hover:border-rose-500/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={canDelete}
                  onChange={(e) => setCanDelete(e.target.checked)}
                  className="mt-0.5 rounded accent-emerald-500 w-4 h-4"
                />
                <div>
                  <span className="block text-xs font-bold text-white">Can Delete</span>
                  <span className="block text-[11px] text-slate-400">
                    Delete bookings &amp; reviews
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white/[0.03] border border-white/10 hover:border-amber-500/30 cursor-pointer">
                <input
                  type="checkbox"
                  checked={canManualBook}
                  onChange={(e) => setCanManualBook(e.target.checked)}
                  className="mt-0.5 rounded accent-emerald-500 w-4 h-4"
                />
                <div>
                  <span className="block text-xs font-bold text-white">Can Manual Book</span>
                  <span className="block text-[11px] text-slate-400">
                    Log walk-in / phone bookings
                  </span>
                </div>
              </label>
            </div>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isCreating}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isCreating ? 'Creating...' : 'Create Staff User'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Existing Users List */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 px-1">
          Admin &amp; Staff Accounts
        </h3>

        {isLoading ? (
          <div className="p-8 rounded-2xl glass-panel border border-white/10 text-center text-slate-400 text-sm">
            Loading accounts...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {users.map((u) => {
              const isMain = u.role === 'main_admin';
              const isBusy = busyUserId === u.id;
              return (
                <div
                  key={u.id}
                  className={`p-5 rounded-2xl glass-panel border shadow-xl flex flex-col justify-between gap-4 ${
                    isMain ? 'border-emerald-500/35' : 'border-white/10'
                  }`}
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="block text-base font-black text-white truncate">
                          @{u.username}
                        </span>
                        <span className="block text-[11px] text-slate-400">
                          Created {new Date(u.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border shrink-0 ${
                          isMain
                            ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                            : 'bg-sky-500/15 border-sky-400/30 text-sky-300'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{isMain ? 'Main Admin' : 'Staff'}</span>
                      </span>
                    </div>

                    {/* Permission Toggles */}
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { key: 'canEdit', label: 'Edit / Approve' },
                          { key: 'canDelete', label: 'Delete' },
                          { key: 'canManualBook', label: 'Manual Book' },
                        ] as { key: keyof AdminPermissions; label: string }[]
                      ).map((perm) => {
                        const enabled = isMain || u.permissions[perm.key];
                        return (
                          <button
                            key={perm.key}
                            type="button"
                            disabled={isMain || isBusy}
                            onClick={() => handleTogglePermission(u, perm.key)}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border flex items-center gap-1.5 transition-all ${
                              enabled
                                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                : 'bg-white/5 border-white/10 text-slate-500'
                            } ${
                              isMain
                                ? 'cursor-default opacity-90'
                                : 'cursor-pointer hover:brightness-110'
                            }`}
                            title={
                              isMain
                                ? 'Main Admin always has full permissions'
                                : `Click to toggle ${perm.label}`
                            }
                          >
                            {enabled ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <X className="w-3 h-3 text-slate-500" />
                            )}
                            <span>{perm.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        setResetTarget(u);
                        setResetPasswordValue('');
                      }}
                      className="px-3 py-2 rounded-xl text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Reset Password</span>
                    </button>

                    {!isMain && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleDeleteUser(u)}
                        className="px-3 py-2 rounded-xl text-xs font-bold bg-rose-600/15 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Reset Staff Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-md mx-4 sm:mx-auto my-auto p-5 sm:p-6 rounded-3xl glass-panel border border-white/20 shadow-2xl bg-arena-surface">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <div>
                <h4 className="text-base font-bold text-white">Reset Password</h4>
                <p className="text-xs text-slate-400">Account: @{resetTarget.username}</p>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  New Password * (min 6 chars)
                </label>
                <input
                  type="password"
                  value={resetPasswordValue}
                  onChange={(e) => setResetPasswordValue(e.target.value)}
                  required
                  minLength={6}
                  placeholder="Enter new password"
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isResetting}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer disabled:opacity-50"
                >
                  {isResetting ? 'Saving...' : 'Save New Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
