"use client";

import React, { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, Pencil, Trash2 } from "lucide-react";



function ContentsPageContent() {
    const [contents, setContents] = useState([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true);

    const searchParams = useSearchParams();
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    useEffect(() => {
        fetchContents();
    }, []);

    useEffect(() => {
        const q = searchParams.get("q");
        if (q !== null) {
            setSearch(q);
        }
    }, [searchParams]);

    const fetchContents = async () => {
        const token = localStorage.getItem("token");

        if (!token) {
            setMessage("Sesi login tidak ditemukan.");
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(
                "http://127.0.0.1:8000/api/v1/contents",
                {
                    headers: {
                        Accept: "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(
                    data.message || "Gagal mengambil data konten."
                );
                return;
            }

            setContents(data.data);
        } catch (error) {
            console.error(error);
            setMessage("Tidak dapat terhubung ke server.");
        } finally {
            setLoading(false);
        }
    };

    const deleteContent = async (id) => {
        const confirmDelete = window.confirm(
            "Apakah Anda yakin ingin menghapus konten ini?"
        );

        if (!confirmDelete) {
            return;
        }

        const token = localStorage.getItem("token");

        try {
            const response = await fetch(
                `http://127.0.0.1:8000/api/v1/contents/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Accept: "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(
                    data.message || "Gagal menghapus konten."
                );
                return;
            }

            setContents((previousContents) =>
                previousContents.filter(
                    (content) => content.id !== id
                )
            );
        } catch (error) {
            console.error(error);
            alert("Tidak dapat terhubung ke server.");
        }
    };

    const getStatusLabel = (status) => {
        const labels = {
            draft: "Draft",
            review: "Di Tinjau",
            revision: "Revisi",
            approved: "Disetujui",
            scheduled: "Terjadwal",
            ready: "Siap Dipublikasikan",
            published: "Dipublikasikan",
            rejected: "Ditolak",
        };

        return labels[status] || status;
    };

    const getStatusClass = (status) => {
        return `content-status status-${status}`;
    };

    const formatDate = (date) => {
        if (!date) {
            return "-";
        }

        return new Date(date).toLocaleDateString(
            "en-US",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
            }
        );
    };

    const filteredContents = contents.filter((content) => {
        const matchesSearch =
            content.title
                .toLowerCase()
                .includes(search.toLowerCase()) ||
            content.description
                ?.toLowerCase()
                .includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "all" ||
            content.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    return (
        <div className="content-management-page">

            {/* PAGE INTRO */}

            <section className="management-header">

                <div className="management-heading">

                    <span className="management-eyebrow">
                        PUSTAKA KONTEN
                    </span>

                    <h2>
                        Konten Saya
                    </h2>

                    <p>
                        Kelola, edit, dan pantau setiap konten di ruang kerja Anda.
                    </p>

                </div>

                <Link
                    href="/creator/contents/create"
                    className="management-create-button"
                >
                    Buat Konten
                </Link>

            </section>


            {/* MANAGEMENT PANEL */}

            <section className="management-panel">

                {/* TOOLBAR */}

                <div className="management-toolbar">

                    <div className="toolbar-left">

                        <div className="management-search">

                            <input
                                type="text"
                                placeholder="Cari konten..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />

                        </div>

                        <select
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(
                                    event.target.value
                                )
                            }
                            className="management-filter"
                        >

                            <option value="all">
                                Semua Status
                            </option>

                            <option value="draft">
                                Draft
                            </option>

                            <option value="review">
                                Di Tinjau
                            </option>

                            <option value="revision">
                                Revisi
                            </option>

                            <option value="approved">
                                Disetujui
                            </option>

                            <option value="scheduled">
                                Terjadwal
                            </option>

                            <option value="published">
                                Dipublikasikan
                            </option>

                        </select>

                    </div>


                    <div className="content-count">

                        <span>
                            {filteredContents.length}
                        </span>

                        {filteredContents.length === 1
                            ? " konten"
                            : " konten"}

                    </div>

                </div>


                {/* MESSAGE */}

                {message && (

                    <div className="dashboard-message">
                        {message}
                    </div>

                )}


                {/* LOADING */}

                {loading && (

                    <div className="management-loading">

                        <div className="loading-circle"></div>

                        <p>
                            Memuat konten Anda...
                        </p>

                    </div>

                )}


                {/* CONTENT TABLE */}

                {!loading &&
                    filteredContents.length > 0 && (

                        <div className="content-table-wrapper">

                            <div className="content-table">

                                {/* TABLE HEADER */}

                                <div className="content-table-header">

                                    <div>
                                        Konten
                                    </div>

                                    <div>
                                        Status
                                    </div>

                                    <div>
                                        Dibuat
                                    </div>

                                    <div>
                                        Aksi
                                    </div>

                                </div>


                                {/* TABLE ROW */}

                                {filteredContents.map(
                                    (content) => (

                                        <div
                                            className="content-table-row"
                                            key={content.id}
                                        >

                                            {/* CONTENT */}

                                            <div className="table-content-info" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>

                                                {content.thumbnail ? (
                                                    <img 
                                                        src={`http://127.0.0.1:8000/storage/${content.thumbnail}`} 
                                                        alt={content.title} 
                                                        style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '8px' }} 
                                                    />
                                                ) : (
                                                    <div style={{ width: '64px', height: '64px', background: 'var(--border)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: 'var(--text-secondary)' }}>
                                                        No Img
                                                    </div>
                                                )}

                                                <div>

                                                    <h3>
                                                        {content.title}
                                                    </h3>

                                                    <p>
                                                        {content.description ||
                                                            "Tidak ada deskripsi tersedia."}
                                                    </p>

                                                </div>

                                            </div>


                                            {/* STATUS */}

                                            <div className="table-status">

                                                <span
                                                    className={getStatusClass(
                                                        content.status
                                                    )}
                                                >
                                                    {getStatusLabel(
                                                        content.status
                                                    )}
                                                </span>

                                            </div>


                                            {/* DATE */}

                                            <div className="table-date">

                                                {formatDate(
                                                    content.created_at
                                                )}

                                            </div>


                                            {/* ACTION */}

                                            <div className="table-actions" style={{ display: 'flex', gap: '8px' }}>
                                                <Link
                                                    href={`/creator/contents/${content.id}`}
                                                    className="table-action-icon-button"
                                                    title="Lihat Detail"
                                                >
                                                    <Eye size={18} />
                                                </Link>

                                                <Link
                                                    href={`/creator/contents/${content.id}/edit`}
                                                    className="table-action-icon-button"
                                                    title="Edit Konten"
                                                >
                                                    <Pencil size={18} />
                                                </Link>


                                                {content.status === "draft" && (

                                                    <button
                                                        className="table-action-icon-button delete-icon"
                                                        onClick={() =>
                                                            deleteContent(
                                                                content.id
                                                            )
                                                        }
                                                        title="Hapus Konten"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>

                                                )}

                                            </div>

                                        </div>

                                    )
                                )}

                            </div>

                        </div>

                    )}


                {/* EMPTY STATE */}

                {!loading &&
                    filteredContents.length === 0 && (

                        <div className="management-empty">

                            <span>
                                PUSTAKA KONTEN
                            </span>

                            <h3>
                                Tidak ada konten ditemukan
                            </h3>

                            <p>
                                Mulai buat konten dan kelola alur kerja produksi Anda dari sini.
                            </p>

                            <Link
                                href="/creator/contents/create"
                                className="management-create-button"
                            >
                                Buat Konten
                            </Link>

                        </div>

                    )}

            </section>

        </div>
    );
}

export default function ContentsPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <ContentsPageContent />
        </Suspense>
    );
}