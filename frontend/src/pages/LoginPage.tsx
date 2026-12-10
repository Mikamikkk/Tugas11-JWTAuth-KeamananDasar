import axios from 'axios';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { user, isLoading, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isLoading) {
    return (
      <div className="center-screen">
        <p className="muted">Memulihkan sesi...</p>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/datasets" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await login(email, password);
      navigate('/datasets');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        if (status === 401) {
          setError('Email atau password salah. Silakan periksa kembali.');
        } else if (status === 429) {
          setError(
            'Terlalu banyak percobaan login. Silakan tunggu 1 menit lalu coba lagi.',
          );
        } else {
          setError('Login gagal. Pastikan server backend sedang berjalan.');
        }
      } else {
        setError('Terjadi kesalahan tak terduga.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="center-screen">
      <div className="card auth-card">
        <h1>Masuk</h1>
        <p className="muted" style={{ marginBottom: 20 }}>
          Gunakan akun kamu untuk mengelola datasets.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="muted" style={{ marginTop: 18 }}>
          Belum punya akun? <Link to="/register">Daftar di sini</Link>
        </p>
      </div>
    </div>
  );
}