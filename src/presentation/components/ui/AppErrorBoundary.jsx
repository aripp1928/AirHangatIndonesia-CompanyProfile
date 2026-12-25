import { Component } from 'react';

/**
 * Penangkap error render agar kegagalan tak terduga tidak menampilkan layar
 * kosong. Pengguna mendapat pesan ramah, tombol muat ulang, dan tautan beranda.
 */
export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Terjadi kesalahan tampilan:', error, info?.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="boot-screen boot-screen--error" role="alert">
        <span className="boot-screen__badge" aria-hidden="true">
         !
        </span>
        <h1>Ups, halaman mengalami kendala</h1>
        <p>
          Kesalahan tak terduga terjadi saat menampilkan halaman ini. Coba muat ulang; bila masih
          berlanjut, hubungi tim pengelola situs.
        </p>
        <div className="boot-screen__actions">
          <button type="button" className="btn btn--primary btn--md" onClick={() => window.location.reload()}>
            Muat ulang halaman
          </button>
          <a
            className="btn btn--outline-dark btn--md"
            href={import.meta.env.BASE_URL || '/'}
            onClick={() => this.setState({ hasError: false })}
          >
            Kembali ke beranda
          </a>
        </div>
      </div>
    );
  }
}
