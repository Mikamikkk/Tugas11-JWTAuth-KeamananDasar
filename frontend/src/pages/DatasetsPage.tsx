import axios from 'axios';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Navbar } from '../components/Navbar';
import { api } from '../lib/api';
import type { Dataset, User } from '../types/auth';

export function DatasetsPage() {
  const [profile, setProfile] = useState<User | null>(null);
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [selected, setSelected] = useState<Dataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State form Tambah / Edit
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('general');
  const [rowCount, setRowCount] = useState('0');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [meRes, listRes] = await Promise.all([
        api.get<User>('/auth/me'),
        api.get<Dataset[]>('/datasets'),
      ]);
      setProfile(meRes.data);
      setDatasets(listRes.data);
    } catch {
      setError('Gagal memuat data datasets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('general');
    setRowCount('0');
    setDescription('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title: title.trim(),
      category: category.trim() || 'general',
      rowCount: Number(rowCount) || 0,
      description: description.trim(),
    };

    try {
      if (editingId !== null) {
        const res = await api.patch<Dataset>(`/datasets/${editingId}`, payload);
        setDatasets((prev) =>
          prev.map((d) => (d.id === editingId ? res.data : d)),
        );
        if (selected?.id === editingId) setSelected(res.data);
      } else {
        const res = await api.post<Dataset>('/datasets', payload);
        setDatasets((prev) => [res.data, ...prev]);
      }
      resetForm();
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const msg = err.response?.data?.message;
        setError(Array.isArray(msg) ? msg.join(', ') : (msg ?? 'Gagal menyimpan.'));
      } else {
        setError('Gagal menyimpan dataset.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleViewDetail = async (id: number) => {
    setError(null);
    try {
      const res = await api.get<Dataset>(`/datasets/${id}`);
      setSelected(res.data);
    } catch {
      setError('Gagal mengambil detail dataset.');
    }
  };

  const handleStartEdit = (dataset: Dataset) => {
    setEditingId(dataset.id);
    setTitle(dataset.title);
    setCategory(dataset.category);
    setRowCount(String(dataset.rowCount));
    setDescription(dataset.description ?? '');
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Yakin ingin menghapus dataset ini?')) return;
    setError(null);
    try {
      await api.delete(`/datasets/${id}`);
      setDatasets((prev) => prev.filter((d) => d.id !== id));
      if (selected?.id === id) setSelected(null);
      if (editingId === id) resetForm();
    } catch {
      setError('Gagal menghapus dataset.');
    }
  };

  return (
    <>
      <Navbar />
      <main className="page-container">
        <div className="page-header">
          <div>
            <h1>Datasets Saya</h1>
            <p className="muted">
              {profile
                ? `Masuk sebagai ${profile.name ?? profile.email} (ID #${profile.id})`
                : 'Kelola koleksi dataset pribadi kamu.'}
            </p>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="stack-lg">
          {/* Form Tambah / Edit */}
          <section className="card">
            <h2>{editingId !== null ? `Edit Dataset #${editingId}` : 'Tambah Dataset'}</h2>
            <form onSubmit={handleSubmit} className="form-stack">
              <div className="field">
                <label htmlFor="ds-title">Judul</label>
                <input
                  id="ds-title"
                  type="text"
                  required
                  minLength={2}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Data Kualitas Udara 2026"
                />
              </div>

              <div className="form-row">
                <div className="field">
                  <label htmlFor="ds-category">Kategori</label>
                  <input
                    id="ds-category"
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="mis. lingkungan, keuangan"
                  />
                </div>
                <div className="field">
                  <label htmlFor="ds-rows">Jumlah Baris</label>
                  <input
                    id="ds-rows"
                    type="number"
                    min={0}
                    value={rowCount}
                    onChange={(e) => setRowCount(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="ds-desc">Deskripsi</label>
                <textarea
                  id="ds-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ringkasan singkat isi dataset (opsional)"
                />
              </div>

              <div className="actions">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving
                    ? 'Menyimpan...'
                    : editingId !== null
                      ? 'Simpan Perubahan'
                      : 'Tambah Dataset'}
                </button>
                {editingId !== null && (
                  <button type="button" className="btn" onClick={resetForm}>
                    Batal
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Detail Dataset (hasil GET /datasets/:id) */}
          {selected && (
            <section className="card">
              <div className="page-header" style={{ marginBottom: 12 }}>
                <h2>Detail Dataset #{selected.id}</h2>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setSelected(null)}
                >
                  Tutup
                </button>
              </div>
              <p style={{ margin: '0 0 6px', fontWeight: 600 }}>{selected.title}</p>
              <p className="muted" style={{ marginBottom: 10 }}>
                {selected.description || 'Tidak ada deskripsi.'}
              </p>
              <div className="actions">
                <span className="badge">kategori: {selected.category}</span>
                <span className="badge">baris: {selected.rowCount}</span>
                <span className="badge">ownerId: {selected.ownerId}</span>
              </div>
            </section>
          )}

          {/* Tabel Daftar Dataset */}
          <section className="card">
            <h2>Daftar Dataset ({datasets.length})</h2>
            {loading ? (
              <p className="muted">Memuat...</p>
            ) : datasets.length === 0 ? (
              <p className="muted">Belum ada dataset. Tambahkan satu di atas.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Judul</th>
                      <th>Kategori</th>
                      <th>Baris</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {datasets.map((ds) => (
                      <tr key={ds.id}>
                        <td className="mono">#{ds.id}</td>
                        <td>{ds.title}</td>
                        <td>
                          <span className="badge">{ds.category}</span>
                        </td>
                        <td className="mono">{ds.rowCount.toLocaleString()}</td>
                        <td>
                          <div className="actions">
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => handleViewDetail(ds.id)}
                            >
                              Detail
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => handleStartEdit(ds)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-danger"
                              onClick={() => handleDelete(ds.id)}
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}