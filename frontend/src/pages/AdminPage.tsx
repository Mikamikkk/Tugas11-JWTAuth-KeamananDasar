import axios from 'axios';
import { useEffect, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { api } from '../lib/api';
import type { Dataset, User } from '../types/auth';

interface AdminDataset extends Dataset {
  owner: {
    id: number;
    email: string;
    name: string | null;
  };
}

interface AdminOverview {
  stats: {
    totalUsers: number;
    totalDatasets: number;
  };
  users: User[];
  datasets: AdminDataset[];
}

export function AdminPage() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<AdminOverview>('/admin/overview')
      .then((res) => setData(res.data))
      .catch((err) => {
        if (axios.isAxiosError(err) && err.response?.status === 403) {
          setError('Akses ditolak (403): halaman ini khusus admin.');
        } else {
          setError('Gagal memuat ringkasan admin.');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <main className="page-container">
        <div className="page-header">
          <div>
            <h1>Panel Admin</h1>
            <p className="muted">
              Ringkasan seluruh pengguna dan datasets (diproteksi RolesGuard).
            </p>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <p className="muted">Memuat data admin...</p>
        ) : (
          data && (
            <>
              <div className="stats-grid">
                <div className="card">
                  <p className="muted">Total Pengguna</p>
                  <div className="stat-value">{data.stats.totalUsers}</div>
                </div>
                <div className="card">
                  <p className="muted">Total Datasets</p>
                  <div className="stat-value">{data.stats.totalDatasets}</div>
                </div>
              </div>

              <div className="stack-lg">
                <section className="card">
                  <h2>Daftar Pengguna</h2>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Nama</th>
                          <th>Email</th>
                          <th>Role</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.users.map((u) => (
                          <tr key={u.id}>
                            <td className="mono">#{u.id}</td>
                            <td>{u.name || '-'}</td>
                            <td>{u.email}</td>
                            <td>
                              <span
                                className={`badge ${u.role === 'admin' ? 'badge-admin' : ''}`}
                              >
                                {u.role}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="card">
                  <h2>Semua Datasets</h2>
                  {data.datasets.length === 0 ? (
                    <p className="muted">Belum ada dataset tersimpan.</p>
                  ) : (
                    <div className="table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Judul</th>
                            <th>Kategori</th>
                            <th>Pemilik</th>
                          </tr>
                        </thead>
                        <tbody>
                          {data.datasets.map((ds) => (
                            <tr key={ds.id}>
                              <td className="mono">#{ds.id}</td>
                              <td>{ds.title}</td>
                              <td>
                                <span className="badge">{ds.category}</span>
                              </td>
                              <td>{ds.owner.email}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            </>
          )
        )}
      </main>
    </>
  );
}