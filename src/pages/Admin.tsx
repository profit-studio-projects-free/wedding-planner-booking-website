import AdminAuth from '../admin/AdminAuth';
import AdminLayout from '../admin/AdminLayout';

export default function Admin() {
  return (
    <AdminAuth>
      {({ session, signOut }) => (
        <AdminLayout email={session.user.email} onSignOut={signOut} />
      )}
    </AdminAuth>
  );
}
