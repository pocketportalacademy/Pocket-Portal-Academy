import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { AlertCircle, ExternalLink, LogIn, LogOut, RefreshCw, Trash2, X } from 'lucide-react';
import { FirebaseError } from 'firebase/app';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import firebaseConfig from '../../firebase-applet-config.json';

interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  organisation: string;
  role: 'Student' | 'Working Professional';
  program: string;
  consent: boolean;
  source: string;
  status: 'new' | 'reviewed' | 'resolved';
  createdAt?: Timestamp | null;
}

interface AdminInquiriesModalProps {
  open: boolean;
  onClose: () => void;
}

export function AdminInquiriesModal({ open, onClose }: AdminInquiriesModalProps) {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const loadInquiries = useCallback(async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    setErrorMsg(null);
    const path = 'inquiries';
    try {
      const q = query(
        collection(db, path),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const snapshot = await getDocs(q);
      const records: InquiryRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name ?? ''),
          email: String(data.email ?? ''),
          phone: String(data.phone ?? ''),
          organisation: String(data.organisation ?? ''),
          role: data.role === 'Working Professional' ? 'Working Professional' : 'Student',
          program: String(data.program ?? ''),
          consent: Boolean(data.consent ?? true),
          source: String(data.source ?? ''),
          status:
            data.status === 'reviewed' || data.status === 'resolved'
              ? data.status
              : 'new',
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
        };
      });
      setInquiries(records);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        setErrorMsg(
          'Access denied or unable to load inquiries. Sign in with the authorized admin Google account.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open && authReady && user) {
      void loadInquiries();
    } else if (!user) {
      setInquiries([]);
      setErrorMsg(null);
    }
  }, [open, authReady, user, loadInquiries]);

  if (!open) return null;

  const handleSignIn = async () => {
    if (signingIn) return;
    setErrorMsg(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      if (error instanceof FirebaseError) {
        switch (error.code) {
          case 'auth/popup-blocked':
            setErrorMsg(
              'Your browser blocked the Google sign-in popup. Allow popups for this site or open this page in a new tab and try again.'
            );
            break;
          case 'auth/popup-closed-by-user':
          case 'auth/cancelled-popup-request':
            setErrorMsg(
              'The Google sign-in window was closed before finishing. Please try again.'
            );
            break;
          case 'auth/unauthorized-domain':
            setErrorMsg(
              `This domain (${window.location.hostname}) is not yet authorized in Firebase Authentication. Add it under Firebase Console → Authentication → Settings → Authorized domains.`
            );
            break;
          case 'auth/operation-not-allowed':
            setErrorMsg(
              'Google Sign-In is disabled in Firebase Console. Enable Google under Authentication → Sign-in method.'
            );
            break;
          default:
            setErrorMsg(`Google sign-in failed (${error.code}): ${error.message}`);
        }
      } else {
        setErrorMsg(
          error instanceof Error ? error.message : 'Unable to complete Google sign-in.'
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setInquiries([]);
    setErrorMsg(null);
  };

  const handleStatusChange = async (
    inquiry: InquiryRecord,
    nextStatus: 'new' | 'reviewed' | 'resolved'
  ) => {
    if (inquiry.status === nextStatus) return;
    const path = `inquiries/${inquiry.id}`;
    try {
      await updateDoc(doc(db, 'inquiries', inquiry.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setInquiries((prev) =>
        prev.map((item) =>
          item.id === inquiry.id ? { ...item, status: nextStatus } : item
        )
      );
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, path);
      } catch {
        setErrorMsg('Could not update inquiry status. Please verify admin permissions.');
      }
    }
  };

  const handleDelete = async (inquiryId: string) => {
    const path = `inquiries/${inquiryId}`;
    try {
      await deleteDoc(doc(db, 'inquiries', inquiryId));
      setInquiries((prev) => prev.filter((item) => item.id !== inquiryId));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, path);
      } catch {
        setErrorMsg('Could not delete inquiry. Please verify admin permissions.');
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Admin Inquiries Inbox"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1D]/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B172A] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
              Firestore Inquiries
            </p>
            <h2 className="font-display text-lg font-bold text-[#0B172A] dark:text-white">
              Admin Inquiries Inbox
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <>
                <button
                  type="button"
                  onClick={() => void loadInquiries()}
                  disabled={loading}
                  aria-label="Refresh inquiries"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-[#2563EB] cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-red-500 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Admin Inbox"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-300 cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {!user ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Contact Us submissions are stored privately in Firestore. Sign in with the authorized administrator Google account (<span className="font-medium text-slate-800 dark:text-slate-100">sammohanty141@gmail.com</span>) to view and manage inquiries.
              </p>
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void handleSignIn()}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0B172A] dark:bg-[#2563EB] disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 cursor-pointer"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>{signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}</span>
              </button>

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-5 max-w-lg text-left flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-900 dark:text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
                  <div className="space-y-2">
                    <p>{errorMsg}</p>
                    <a
                      href={typeof window !== 'undefined' ? window.location.href : '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] underline underline-offset-2"
                    >
                      <span>Open app in a new tab</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}

              <div className="mt-6 border-t border-slate-200 dark:border-slate-800 pt-5 text-xs text-slate-500 dark:text-slate-400">
                Or open inquiries directly in{' '}
                <a
                  href={`https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/${firebaseConfig.firestoreDatabaseId}/data/~2Finquiries`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline"
                >
                  <span>Firebase Console</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : (
            <>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Signed in as <span className="font-medium text-slate-800 dark:text-slate-200">{user.email}</span>
              </p>

              {errorMsg && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 p-4 text-sm text-red-900 dark:text-red-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {loading ? (
                <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  Loading inquiries from Firestore...
                </p>
              ) : inquiries.length === 0 && !errorMsg ? (
                <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No inquiries submitted yet.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-[#060E1D] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-base font-bold text-[#0B172A] dark:text-white">
                            {inq.name || inq.email || inq.phone}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                            {[inq.email, inq.phone, inq.role].filter(Boolean).join(' · ')}
                          </p>
                          {inq.organisation && (
                            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                              Organisation / Institute: {inq.organisation}
                            </p>
                          )}
                          <p className="mt-1 text-xs font-medium text-[#1D4ED8] dark:text-[#60A5FA]">
                            {inq.program}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Status for ${inq.phone}`}
                            value={inq.status}
                            onChange={(e) =>
                              void handleStatusChange(
                                inq,
                                e.target.value as 'new' | 'reviewed' | 'resolved'
                              )
                            }
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B172A] px-2.5 py-1.5 text-xs font-medium text-[#0B172A] dark:text-white"
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="resolved">Resolved</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => void handleDelete(inq.id)}
                            aria-label={`Delete inquiry from ${inq.phone}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:border-red-500 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {inq.createdAt && (
                        <p className="mt-3 text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          Submitted: {inq.createdAt.toDate().toLocaleString()}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
