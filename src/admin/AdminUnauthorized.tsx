import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export default function AdminUnauthorized({ onSignOut }: { onSignOut: () => Promise<void> }) {
  return (
    <div className="min-h-screen grid place-items-center bg-ivory-50 p-6">
      <div className="card-soft p-10 max-w-md text-center">
        <div className="mx-auto h-12 w-12 rounded-full bg-blush-100 grid place-items-center text-rosegold-500">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <h2 className="mt-6 font-display text-2xl text-ink-900">Access not authorized</h2>
        <p className="mt-3 text-sm text-ink-700/75">
          You are signed in, but you are not authorized as an admin. Please contact the studio
          owner if you believe this is an error.
        </p>
        <div className="mt-7 flex items-center justify-center gap-3">
          <Link to="/" className="btn-ghost">Back to studio</Link>
          <button onClick={onSignOut} className="btn-primary">Sign out</button>
        </div>
      </div>
    </div>
  );
}
