import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Search, Shield, Trash2, UserPlus } from 'lucide-react';
import api from '../../services/api';
import { checkQueryRedirect } from '../../utils/navHelper';
import { formatDateId } from './adminConstants';
import {
  AdminConfirmModal,
  AdminDrawer,
  AdminLayout,
  AdminPageShell,
  useAdminToast,
} from './components/AdminUI';

const AdminUsers = () => {
  const navigate = useNavigate();
  const { showToast } = useAdminToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState({ username: '', password: '', role: 'admin' });

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || '{}');
    } catch {
      return {};
    }
  })();

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/auth/users');
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch {
      showToast('Gagal memuat daftar akun admin', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const openAdd = () => {
    setEditUser(null);
    setForm({ username: '', password: '', role: 'admin' });
    setDrawerOpen(true);
  };

  const openEdit = (user) => {
    setEditUser(user);
    setForm({ username: user.username, password: '', role: user.role || 'admin' });
    setDrawerOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editUser) {
        await api.put(`/auth/users/${editUser.id}`, {
          password: form.password || undefined,
          role: form.role,
        });
        showToast('Akun admin berhasil diperbarui');
      } else {
        await api.post('/auth/register', form);
        showToast('Akun admin baru berhasil ditambahkan');
      }
      setDrawerOpen(false);
      loadUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan akun admin', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/auth/users/${deleteTarget.id}`);
      showToast('Akun admin berhasil dihapus');
      setDeleteTarget(null);
      loadUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus akun admin', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    const target = checkQueryRedirect(val);
    if (target) navigate(target, { state: { unlocked: true } });
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      u.username?.toLowerCase().includes(q) ||
      u.role?.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout drawerOpen={drawerOpen}>
      <AdminPageShell>
        <div className="admin-panel glass">
          <div className="admin-panel-head">
            <div>
              <h1 className="admin-panel-title">Kelola Akun Admin</h1>
              <p className="admin-panel-sub">
                Tambah operator CMS, perbarui kata sandi, dan kelola hak akses portal internal
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div className="admin-search-box" style={{ maxWidth: 260 }}>
                <Search className="ic" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  placeholder="Cari username atau role..."
                />
              </div>
              <button type="button" onClick={openAdd} className="admin-btn admin-btn-amber">
                <UserPlus className="ic-sm" />
                <span>Tambah Admin</span>
              </button>
            </div>
          </div>

          <div className="admin-table-wrap">
            {loading ? (
              <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="admin-skeleton" style={{ height: 48 }} />
                ))}
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="admin-empty-note">
                {searchQuery.trim() ? 'Tidak ada akun admin yang cocok.' : 'Belum ada akun admin terdaftar.'}
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Role</th>
                    <th>Dibuat</th>
                    <th style={{ width: 200 }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const isSelf = String(u.id) === String(currentUser?.id);
                    return (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.username}</strong>{' '}
                          {isSelf && <span className="admin-badge emerald">Anda</span>}
                        </td>
                        <td>
                          <span className={`admin-badge ${u.role === 'superadmin' ? 'purple' : 'blue'}`}>
                            <Shield size={12} style={{ marginRight: 4, display: 'inline' }} />
                            {u.role}
                          </span>
                        </td>
                        <td>{formatDateId(u.created_at)}</td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              onClick={() => openEdit(u)}
                              className="admin-btn admin-btn-sm admin-btn-edit"
                            >
                              <KeyRound className="ic-sm" />
                              <span>Ubah</span>
                            </button>
                            {!isSelf && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(u)}
                                className="admin-btn admin-btn-sm admin-btn-del"
                              >
                                <Trash2 className="ic-sm" />
                                <span>Hapus</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </AdminPageShell>

      <AdminDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editUser ? `Ubah Akun: ${editUser.username}` : 'Tambah Akun Admin Baru'}
        submitting={submitting}
        onSubmit={handleSubmit}
      >
        {!editUser && (
          <div className="admin-d-field">
            <label htmlFor="adminUsername">Username</label>
            <input
              id="adminUsername"
              type="text"
              placeholder="cth: operator_dispar"
              value={form.username}
              onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
              required
            />
          </div>
        )}
        <div className="admin-d-field">
          <label htmlFor="adminPassword">
            {editUser ? 'Password Baru (kosongkan jika tidak diubah)' : 'Password (min. 6 karakter)'}
          </label>
          <input
            id="adminPassword"
            type="password"
            minLength={editUser ? undefined : 6}
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            required={!editUser}
          />
        </div>
        <div className="admin-d-field">
          <label htmlFor="adminRole">Hak Akses (Role)</label>
          <select
            id="adminRole"
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
          >
            <option value="admin">Admin</option>
            <option value="superadmin">Superadmin</option>
          </select>
        </div>
      </AdminDrawer>

      <AdminConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Akun Admin"
        message={`Yakin ingin menghapus akun "${deleteTarget?.username}"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </AdminLayout>
  );
};

export default AdminUsers;
