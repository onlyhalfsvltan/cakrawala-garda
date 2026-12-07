"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Newspaper,
  Images,
  UserRound,
  Wallet,
  Menu,
  ExternalLink,
  Search,
  Plus,
  Pencil,
  Trash2,
  Eye,
  RefreshCw,
  X,
  Clock,
  LoaderCircle,
  ArrowLeft,
  Bell,
  ChevronDown,
  CheckCircle2,
  FileText,
  UserCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type News = {
  id: string;
  title: string;
  category: string;
  date: string;
  excerpt: string | null;
  content: string;
  content_1: string | null;
  content_2: string | null;
  image_url: string | null;
  image_url_2: string | null;
  image_url_3: string | null;
  status: "Dipublikasikan" | "Draft";
  uploaded_at: string;
  published_at: string | null;
  updated_at: string;
};

type NewsForm = {
  title: string;
  category: string;
  date: string;
  excerpt: string;
  content: string;
  content_1: string;
  content_2: string;
};

type ImageSlots = [string | null, string | null, string | null];
type FileSlots = [File | null, File | null, File | null];
type ErrorSlots = [string, string, string];

const emptyForm: NewsForm = {
  title: "",
  category: "Sosial",
  date: "",
  excerpt: "",
  content: "",
  content_1: "",
  content_2: "",
};

const categories = [
  "Sosial",
  "Kemanusiaan",
  "Pendidikan",
  "Pemberdayaan UMKM",
  "Informasi Yayasan",
];

const menuGroups = [
  {
    title: "UTAMA",
    items: [
      { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    title: "KONTEN WEBSITE",
    items: [
      { label: "Kelola Agenda", href: "/admin/agenda", icon: CalendarDays },
      { label: "Kelola Berita", href: "/admin/berita", icon: Newspaper },
      { label: "Kelola Galeri", href: "/admin/galeri", icon: Images },
    ],
  },
  {
    title: "MANAJEMEN",
    items: [
      { label: "Data Anggota", href: "/admin/anggota", icon: UserRound },
      { label: "Data Donasi", href: "/admin/donasi", icon: Wallet },
    ],
  },
];

const inputClass =
  "w-full rounded-xl border border-[#e5e8e2] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#9ca59e] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10 disabled:cursor-not-allowed disabled:bg-[#f5f6f3] disabled:opacity-70";

const BUCKET_NAME = "content-images";
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset();

  return new Date(now.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
}

function formatDate(date: string | null | undefined) {
  if (!date) return "Tanggal belum ditentukan";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return "Tanggal tidak valid";

  return parsed.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

function formatDateTime(date: string | null | undefined) {
  if (!date) return "Belum tersedia";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Tanggal tidak valid";

  return (
    parsed.toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }) + " WIB"
  );
}

function getStoragePath(imageUrl: string | null) {
  if (!imageUrl) return null;

  try {
    const url = new URL(imageUrl);
    const marker = `/storage/v1/object/public/${BUCKET_NAME}/`;
    const index = url.pathname.indexOf(marker);

    if (index === -1) return null;

    return url.pathname
      .slice(index + marker.length)
      .split("/")
      .map((part) => decodeURIComponent(part))
      .join("/");
  } catch {
    return null;
  }
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function getImageUrls(item: News): ImageSlots {
  return [
    item.image_url ?? null,
    item.image_url_2 ?? null,
    item.image_url_3 ?? null,
  ];
}

export default function AdminNewsPage() {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [supabase] = useState(() => createClient());

  // PROFIL ADMINISTRATOR
  const [adminName, setAdminName] = useState("Administrator");
  const [adminRole, setAdminRole] = useState("Admin Yayasan");
  const [adminAvatarUrl, setAdminAvatarUrl] = useState<string | null>(null);

  // NOTIFIKASI
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement | null>(null);

  const [news, setNews] = useState<News[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua Kategori");
  const [statusFilter, setStatusFilter] = useState("Semua Status");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewNews, setPreviewNews] = useState<News | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<NewsForm>(emptyForm);

  const [imagePreviews, setImagePreviews] = useState<ImageSlots>([
    null,
    null,
    null,
  ]);

  const [selectedFiles, setSelectedFiles] = useState<FileSlots>([
    null,
    null,
    null,
  ]);

  const [imageErrors, setImageErrors] = useState<ErrorSlots>([
    "",
    "",
    "",
  ]);

  const fileInputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const objectUrlRefs = useRef<string[]>([]);
  const fetchSequenceRef = useRef(0);

  // MENGAMBIL PROFIL ADMINISTRATOR
  useEffect(() => {
    let active = true;

    const getAdminInfo = async () => {
      // Ambil role dan nama dari API administrator
      try {
        const response = await fetch("/api/admin/role", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (response.ok) {
          const data = await response.json();

          if (active) {
            setAdminName(data.name || "Administrator");
            setAdminRole(
              data.isSuperAdmin ? "Super Admin" : "Admin Yayasan"
            );
          }
        }
      } catch (error) {
        console.error(
          "Gagal mengambil informasi administrator:",
          error
        );
      }

      // Ambil foto profil dari tabel profiles
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;
        if (!user) return;

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("full_name, avatar_url")
          .eq("id", user.id)
          .maybeSingle();

        if (profileError) throw profileError;

        if (active && profile) {
          setAdminAvatarUrl(profile.avatar_url || null);

          if (profile.full_name) {
            setAdminName(profile.full_name);
          }
        }
      } catch (error) {
        console.error("Gagal mengambil profil administrator:", error);
      }
    };

    getAdminInfo();

    return () => {
      active = false;
    };
  }, [supabase]);

  // MENUTUP DROPDOWN NOTIFIKASI KETIKA KLIK DI LUAR
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setIsNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const recordAdminActivity = async (
    action: string,
    description: string
  ) => {
    try {
      const response = await fetch("/api/admin/activity-logs", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          action,
          category: "Berita",
          description,
        }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        console.error(
          "Gagal mencatat aktivitas administrator:",
          result?.message ?? response.statusText
        );
      }
    } catch (error) {
      console.error("Gagal mengirim aktivitas administrator:", error);
    }
  };

  const revokePreviewUrls = useCallback(() => {
    objectUrlRefs.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlRefs.current = [];
  }, []);

  useEffect(() => {
    return () => revokePreviewUrls();
  }, [revokePreviewUrls]);

  useEffect(() => {
    if (!isModalOpen && !previewNews) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      if (previewNews) {
        setPreviewNews(null);
      } else if (isModalOpen && !isSaving) {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isModalOpen, previewNews, isSaving]);

  const fetchNews = useCallback(async () => {
    const sequence = ++fetchSequenceRef.current;

    setIsLoading(true);
    setPageError("");

    try {
      const { data, error } = await supabase
        .from("articles")
        .select("*")
        .order("date", { ascending: false })
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (sequence === fetchSequenceRef.current) {
        setNews((data ?? []) as News[]);
      }
    } catch (error) {
      if (sequence === fetchSequenceRef.current) {
        setPageError(
          `Gagal mengambil data berita: ${getErrorMessage(
            error,
            "Terjadi kesalahan."
          )}`
        );
        setNews([]);
      }
    } finally {
      if (sequence === fetchSequenceRef.current) {
        setIsLoading(false);
      }
    }
  }, [supabase]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const publishedCount = news.filter(
    (item) => item.status === "Dipublikasikan"
  ).length;

  const draftCount = news.filter(
    (item) => item.status === "Draft"
  ).length;

  // DAFTAR BERITA DRAFT UNTUK NOTIFIKASI
  const draftNotifications = [...news]
    .filter((item) => item.status === "Draft")
    .sort((a, b) => {
      const dateA = new Date(
        a.updated_at || a.uploaded_at || 0
      ).getTime();

      const dateB = new Date(
        b.updated_at || b.uploaded_at || 0
      ).getTime();

      return dateB - dateA;
    })
    .slice(0, 5);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredNews = news.filter((item) => {
    const matchesSearch =
      (item.title ?? "").toLowerCase().includes(normalizedQuery) ||
      (item.excerpt ?? "").toLowerCase().includes(normalizedQuery) ||
      (item.content ?? "").toLowerCase().includes(normalizedQuery) ||
      (item.content_1 ?? "").toLowerCase().includes(normalizedQuery) ||
      (item.content_2 ?? "").toLowerCase().includes(normalizedQuery) ||
      (item.category ?? "").toLowerCase().includes(normalizedQuery);

    const matchesCategory =
      categoryFilter === "Semua Kategori" ||
      item.category === categoryFilter;

    const matchesStatus =
      statusFilter === "Semua Status" ||
      item.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const resetFilters = () => {
    setSearchQuery("");
    setCategoryFilter("Semua Kategori");
    setStatusFilter("Semua Status");
  };

  const resetImageState = () => {
    revokePreviewUrls();
    setImagePreviews([null, null, null]);
    setSelectedFiles([null, null, null]);
    setImageErrors(["", "", ""]);
  };

  const openAddModal = () => {
    resetImageState();
    setEditingId(null);
    setFormData({ ...emptyForm, date: getLocalDate() });
    setPageError("");
    setIsModalOpen(true);
  };

  const openEditModal = (item: News) => {
    resetImageState();
    setEditingId(item.id);

    setFormData({
      title: item.title ?? "",
      category: item.category ?? "Sosial",
      date: item.date ?? "",
      excerpt: item.excerpt ?? "",
      content: item.content ?? "",
      content_1: item.content_1 ?? "",
      content_2: item.content_2 ?? "",
    });

    setImagePreviews(getImageUrls(item));
    setSelectedFiles([null, null, null]);
    setImageErrors(["", "", ""]);
    setPageError("");
    setIsModalOpen(true);
  };

  const handleImageChange = (
    index: number,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageErrors((previous) => {
        const next = [...previous] as ErrorSlots;
        next[index] = "Format gambar harus JPEG, PNG, atau WebP.";
        return next;
      });
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setImageErrors((previous) => {
        const next = [...previous] as ErrorSlots;
        next[index] = "Ukuran gambar maksimal 5 MB.";
        return next;
      });
      event.target.value = "";
      return;
    }

    const previousPreview = imagePreviews[index];

    if (previousPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(previousPreview);
      objectUrlRefs.current = objectUrlRefs.current.filter(
        (url) => url !== previousPreview
      );
    }

    const previewUrl = URL.createObjectURL(file);
    objectUrlRefs.current.push(previewUrl);

    setSelectedFiles((previous) => {
      const next = [...previous] as FileSlots;
      next[index] = file;
      return next;
    });

    setImagePreviews((previous) => {
      const next = [...previous] as ImageSlots;
      next[index] = previewUrl;
      return next;
    });

    setImageErrors((previous) => {
      const next = [...previous] as ErrorSlots;
      next[index] = "";
      return next;
    });

    event.target.value = "";
  };

  const removeImage = (index: number) => {
    const previousPreview = imagePreviews[index];

    if (previousPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(previousPreview);
      objectUrlRefs.current = objectUrlRefs.current.filter(
        (url) => url !== previousPreview
      );
    }

    setImagePreviews((previous) => {
      const next = [...previous] as ImageSlots;
      next[index] = null;
      return next;
    });

    setSelectedFiles((previous) => {
      const next = [...previous] as FileSlots;
      next[index] = null;
      return next;
    });

    setImageErrors((previous) => {
      const next = [...previous] as ErrorSlots;
      next[index] = "";
      return next;
    });
  };

  const closeModal = () => {
    if (isSaving) return;

    resetImageState();
    setIsModalOpen(false);
    setEditingId(null);
    setFormData(emptyForm);
    setPageError("");
  };

  const uploadImage = async (file: File, userId: string) => {
    const extensionByType: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };

    const extension = extensionByType[file.type];

    if (!extension) {
      throw new Error("Format gambar tidak didukung.");
    }

    const filePath = `berita/${userId}/${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) {
      throw new Error(`Gagal mengunggah gambar: ${error.message}`);
    }

    const { data } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    return {
      imageUrl: data.publicUrl,
      filePath,
    };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSaving) return;

    if (!formData.title.trim()) {
      setPageError("Judul berita wajib diisi.");
      return;
    }

    if (!formData.content.trim()) {
      setPageError("Isi berita wajib diisi.");
      return;
    }

    if (!imagePreviews[0]) {
      setPageError("Foto utama wajib diunggah.");
      return;
    }

    if (imageErrors.some(Boolean)) {
      setPageError("Periksa kembali gambar yang dipilih.");
      return;
    }

    setIsSaving(true);
    setPageError("");
    setSuccessMessage("");

    const uploadedFilePaths: string[] = [];

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error(
          "Sesi login tidak ditemukan. Silakan login kembali sebagai admin."
        );
      }

      const existingNews =
        editingId !== null
          ? news.find((item) => item.id === editingId)
          : null;

      const imageUrls: ImageSlots = [...imagePreviews];

      for (let index = 0; index < 3; index++) {
        const file = selectedFiles[index];
        if (!file) continue;

        const uploaded = await uploadImage(file, user.id);

        imageUrls[index] = uploaded.imageUrl;
        uploadedFilePaths.push(uploaded.filePath);
      }

      if (!imageUrls[0]) {
        throw new Error("Foto utama wajib diunggah.");
      }

      const payload = {
        title: formData.title.trim(),
        category: formData.category,
        date: formData.date || getLocalDate(),
        excerpt: formData.excerpt.trim() || null,
        content: formData.content.trim(),
        content_1: formData.content_1.trim() || null,
        content_2: formData.content_2.trim() || null,
        image_url: imageUrls[0],
        image_url_2: imageUrls[1],
        image_url_3: imageUrls[2],
      };

      if (editingId !== null) {
        const { error } = await supabase
          .from("articles")
          .update(payload)
          .eq("id", editingId);

        if (error) {
          throw new Error(`Gagal memperbarui berita: ${error.message}`);
        }

        const oldImageUrls = existingNews
          ? getImageUrls(existingNews)
          : [null, null, null];

        const newImageUrls = [
          payload.image_url,
          payload.image_url_2,
          payload.image_url_3,
        ];

        const oldPathsToRemove = oldImageUrls
          .filter(
            (url): url is string =>
              Boolean(url) && !newImageUrls.includes(url)
          )
          .map((url) => getStoragePath(url))
          .filter((path): path is string => Boolean(path));

        if (oldPathsToRemove.length > 0) {
          const { error: removeError } = await supabase.storage
            .from(BUCKET_NAME)
            .remove(oldPathsToRemove);

          if (removeError) {
            console.error("Gagal menghapus gambar lama:", removeError);
          }
        }

        uploadedFilePaths.length = 0;

        await recordAdminActivity(
          "Mengedit berita",
          `Memperbarui berita "${payload.title}" dengan kategori ${payload.category}.`
        );

        setSuccessMessage("Berita berhasil diperbarui.");
      } else {
        const { error } = await supabase.from("articles").insert({
          ...payload,
          status: "Draft",
          created_by: user.id,
        });

        if (error) {
          throw new Error(`Gagal menambahkan berita: ${error.message}`);
        }

        uploadedFilePaths.length = 0;

        await recordAdminActivity(
          "Menambahkan berita",
          `Menambahkan berita baru "${payload.title}" dengan kategori ${payload.category} sebagai Draft.`
        );

        setSuccessMessage("Berita berhasil ditambahkan sebagai Draft.");
      }

      resetImageState();
      setIsModalOpen(false);
      setEditingId(null);
      setFormData(emptyForm);

      await fetchNews();
    } catch (error) {
      if (uploadedFilePaths.length > 0) {
        const { error: cleanupError } = await supabase.storage
          .from(BUCKET_NAME)
          .remove(uploadedFilePaths);

        if (cleanupError) {
          console.error(
            "Gagal membersihkan gambar sementara:",
            cleanupError
          );
        }
      }

      setPageError(
        getErrorMessage(error, "Terjadi kesalahan saat menyimpan berita.")
      );
    } finally {
      setIsSaving(false);
    }
  };

  const toggleStatus = async (item: News) => {
    if (processingId) return;

    const newStatus =
      item.status === "Dipublikasikan"
        ? "Draft"
        : "Dipublikasikan";

    setProcessingId(item.id);
    setPageError("");
    setSuccessMessage("");

    try {
      const { error } = await supabase
        .from("articles")
        .update({ status: newStatus })
        .eq("id", item.id);

      if (error) throw error;

      await recordAdminActivity(
        newStatus === "Dipublikasikan"
          ? "Mempublikasikan berita"
          : "Mengubah berita menjadi Draft",
        `Mengubah status berita "${item.title}" dari ${item.status} menjadi ${newStatus}.`
      );

      setSuccessMessage(
        newStatus === "Dipublikasikan"
          ? "Berita berhasil dipublikasikan."
          : "Berita berhasil dijadikan Draft."
      );

      await fetchNews();
    } catch (error) {
      setPageError(
        `Gagal mengubah status: ${getErrorMessage(
          error,
          "Terjadi kesalahan."
        )}`
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (item: News) => {
    if (processingId) return;

    const confirmed = window.confirm(
      `Yakin ingin menghapus berita "${item.title}"? Tindakan ini tidak dapat dibatalkan.`
    );

    if (!confirmed) return;

    setProcessingId(item.id);
    setPageError("");
    setSuccessMessage("");

    try {
      const { error } = await supabase
        .from("articles")
        .delete()
        .eq("id", item.id);

      if (error) throw error;

      const imagePaths = getImageUrls(item)
        .filter((url): url is string => Boolean(url))
        .map((url) => getStoragePath(url))
        .filter((path): path is string => Boolean(path));

      if (imagePaths.length > 0) {
        const { error: storageError } = await supabase.storage
          .from(BUCKET_NAME)
          .remove(imagePaths);

        if (storageError) {
          console.error("Gagal menghapus gambar berita:", storageError);
        }
      }

      await recordAdminActivity(
        "Menghapus berita",
        `Menghapus berita "${item.title}" dari kategori ${item.category}.`
      );

      setSuccessMessage("Berita berhasil dihapus.");
      await fetchNews();
    } catch (error) {
      setPageError(
        `Gagal menghapus berita: ${getErrorMessage(
          error,
          "Terjadi kesalahan."
        )}`
      );
    } finally {
      setProcessingId(null);
    }
  };

  const renderArticleBody = (item: News) => (
    <div className="space-y-7">
      {item.excerpt && (
        <div className="border-l-4 border-[#d8b76a] bg-[#f7f7f2] px-5 py-5">
          <p className="text-base font-medium leading-8 text-[#526157] sm:text-lg">
            {item.excerpt}
          </p>
        </div>
      )}

      <div className="whitespace-pre-line break-words text-sm leading-8 text-[#526157] sm:text-base">
        {item.content}
      </div>

      {item.image_url_2 && (
        <figure className="overflow-hidden rounded-2xl">
          <img
            src={item.image_url_2}
            alt={`${item.title} - Foto tambahan`}
            className="max-h-[500px] w-full object-cover"
          />
          <figcaption className="mt-2 text-center text-xs text-[#8a948d]">
            Foto Tambahan
          </figcaption>
        </figure>
      )}

      {item.content_1 && (
        <div className="whitespace-pre-line break-words text-sm leading-8 text-[#526157] sm:text-base">
          {item.content_1}
        </div>
      )}

      {item.image_url_3 && (
        <figure className="overflow-hidden rounded-2xl">
          <img
            src={item.image_url_3}
            alt={`${item.title} - Foto tambahan 1`}
            className="max-h-[500px] w-full object-cover"
          />
          <figcaption className="mt-2 text-center text-xs text-[#8a948d]">
            Foto Tambahan 1
          </figcaption>
        </figure>
      )}

      {item.content_2 && (
        <div className="whitespace-pre-line break-words text-sm leading-8 text-[#526157] sm:text-base">
          {item.content_2}
        </div>
      )}
    </div>
  );

  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#102f26] text-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="border-b border-white/10 px-7 py-7">
          <p className="text-lg font-bold tracking-wide">
            CAKRAWALA GARDA
          </p>
          <p className="mt-1 text-xs text-white/55">
            Administrator Panel
          </p>
        </div>

        <nav
          aria-label="Navigasi administrator"
          className="flex-1 space-y-7 overflow-y-auto px-4 py-7"
        >
          {menuGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-white/40">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                        active
                          ? "bg-[#d8b76a] text-[#102f26]"
                          : "text-white/75 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon size={18} />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-5">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <ExternalLink size={17} />
            Lihat Website
          </Link>

          <form action="/admin/logout" method="POST">
            <button
              type="submit"
              className="mt-1 w-full rounded-xl px-3 py-3 text-left text-sm text-red-300 transition hover:bg-red-500/10"
            >
              Keluar dari Admin
            </button>
          </form>

          <p className="mt-4 px-3 text-[10px] text-white/40">
            © 2026 Cakrawala Garda Indonesia
          </p>
        </div>
      </aside>

      {/* KONTEN UTAMA */}
      <section className="min-w-0 lg:pl-72">
        <div className="mx-auto max-w-[1440px] space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          {/* HEADER */}
          <header className="flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#e5e8e2] bg-white text-[#153f32] transition hover:bg-[#f4f6f3] lg:hidden"
                aria-label="Buka menu"
                aria-controls="admin-sidebar"
                aria-expanded={sidebarOpen}
              >
                <Menu size={21} />
              </button>

              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                  Administrator Panel
                </p>
                <h1 className="mt-1 text-xl font-bold text-[#153f32] sm:text-2xl">
                  Kelola Berita
                </h1>
              </div>
            </div>

            {/* NOTIFIKASI DAN PROFIL */}
            <div className="flex shrink-0 items-center gap-3 sm:gap-4">
              {/* NOTIFICATION BELL */}
              <div className="relative" ref={notificationRef}>
                <button
                  type="button"
                  onClick={() =>
                    setIsNotificationOpen((previous) => !previous)
                  }
                  aria-label="Buka notifikasi"
                  aria-expanded={isNotificationOpen}
                  aria-haspopup="true"
                  className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                    isNotificationOpen
                      ? "border-[#153f32] bg-[#edf2ed] text-[#153f32]"
                      : "border-[#e5e8e2] bg-white text-[#526157] hover:bg-[#f2f5f0]"
                  }`}
                >
                  <Bell size={19} />

                  {draftCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-[19px] min-w-[19px] items-center justify-center rounded-full border-2 border-[#f7f7f2] bg-red-500 px-1 text-[9px] font-bold text-white">
                      {draftCount > 99 ? "99+" : draftCount}
                    </span>
                  )}
                </button>

                {/* DROPDOWN NOTIFIKASI */}
                {isNotificationOpen && (
                  <div className="absolute right-0 top-12 z-[80] w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-xl">
                    <div className="flex items-center justify-between border-b border-[#edf0eb] px-5 py-4">
                      <div>
                        <h3 className="text-sm font-bold text-[#153f32]">
                          Notifikasi
                        </h3>
                        <p className="mt-1 text-xs text-[#8a948d]">
                          Ringkasan pengelolaan berita
                        </p>
                      </div>

                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">
                        {draftCount} Draft
                      </span>
                    </div>

                    <div className="max-h-[360px] overflow-y-auto">
                      {isLoading ? (
                        <div className="flex flex-col items-center px-5 py-9 text-center">
                          <LoaderCircle
                            size={22}
                            className="animate-spin text-[#153f32]"
                          />
                          <p className="mt-3 text-xs text-[#8a948d]">
                            Memuat notifikasi...
                          </p>
                        </div>
                      ) : draftNotifications.length > 0 ? (
                        <div className="divide-y divide-[#edf0eb]">
                          {draftNotifications.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setIsNotificationOpen(false);
                                openEditModal(item);
                              }}
                              className="flex w-full gap-3 px-5 py-4 text-left transition hover:bg-[#f8f9f6]"
                            >
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                                <FileText size={17} />
                              </span>

                              <span className="min-w-0 flex-1">
                                <span className="block line-clamp-2 text-xs font-semibold leading-5 text-[#26332e]">
                                  {item.title}
                                </span>

                                <span className="mt-1 block text-[10px] text-[#8a948d]">
                                  {item.category}
                                </span>

                                <span className="mt-1 block text-[10px] text-amber-700">
                                  Menunggu publikasi
                                </span>
                              </span>

                              <ChevronDown
                                size={15}
                                className="mt-1 shrink-0 -rotate-90 text-[#a1aaa2]"
                              />
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="px-5 py-9 text-center">
                          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-700">
                            <CheckCircle2 size={23} />
                          </span>

                          <p className="mt-3 text-sm font-semibold text-[#153f32]">
                            Tidak ada berita Draft
                          </p>

                          <p className="mt-1 text-xs leading-5 text-[#8a948d]">
                            Semua berita sudah dipublikasikan atau belum
                            ada berita yang ditambahkan.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="border-t border-[#edf0eb] bg-[#fcfcfa] px-5 py-3">
                      <p className="text-[10px] leading-5 text-[#929b94]">
                        Notifikasi ini menampilkan berita berstatus Draft
                        yang perlu ditinjau sebelum dipublikasikan.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* PROFIL ADMINISTRATOR */}
              <div className="flex min-w-0 items-center gap-3 border-l border-[#e5e8e2] pl-3 sm:pl-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e5e8e2] bg-[#153f32] text-sm font-bold uppercase text-[#d8b76a]">
                  {adminAvatarUrl ? (
                    <img
                      src={adminAvatarUrl}
                      alt={`Foto profil ${adminName}`}
                      className="h-full w-full object-cover"
                      onError={() => setAdminAvatarUrl(null)}
                    />
                  ) : (
                    adminName.trim().charAt(0) || "A"
                  )}
                </div>

                <div className="hidden min-w-0 sm:block">
                  <p className="max-w-[200px] truncate text-sm font-bold text-[#153f32]">
                    {adminName}
                  </p>
                  <p className="text-xs text-[#929b94]">{adminRole}</p>
                </div>
              </div>
            </div>
          </header>

          <section className="flex flex-col justify-between gap-5 rounded-2xl border border-[#e5e8e2] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                Manajemen Konten
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#153f32] sm:text-3xl">
                Kelola Berita
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#6b756f]">
                Kelola informasi, artikel, dan berita terbaru yayasan.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white shadow-sm transition hover:bg-[#102f26]"
            >
              <Plus size={18} />
              Tambah Berita
            </button>
          </section>

          {pageError && !isModalOpen && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
            >
              {pageError}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm text-green-700"
            >
              {successMessage}
            </div>
          )}

          {/* STATISTIK */}
          <section
            aria-label="Statistik berita"
            className="grid gap-4 sm:grid-cols-3"
          >
            {[
              {
                label: "Total Berita",
                value: news.length,
                note: "Seluruh artikel berita",
                icon: <Newspaper size={19} />,
                style: "bg-[#edf2ed] text-[#153f32]",
              },
              {
                label: "Dipublikasikan",
                value: publishedCount,
                note: "Tampil di website",
                icon: <Eye size={19} />,
                style: "bg-green-50 text-green-700",
              },
              {
                label: "Draft",
                value: draftCount,
                note: "Belum dipublikasikan",
                icon: <Pencil size={19} />,
                style: "bg-amber-50 text-amber-700",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#e5e8e2] bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-[#6b756f]">
                    {stat.label}
                  </p>
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.style}`}
                  >
                    {stat.icon}
                  </span>
                </div>
                <p className="mt-4 text-3xl font-bold tabular-nums text-[#153f32]">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-[#8a948d]">{stat.note}</p>
              </div>
            ))}
          </section>

          {/* DAFTAR BERITA */}
          <section className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-[#e5e8e2] px-6 py-5 sm:flex-row sm:items-center sm:px-7">
              <div>
                <h2 className="text-base font-bold text-[#153f32]">
                  Daftar Berita Yayasan
                </h2>
                <p className="mt-1 text-sm text-[#6b756f]">
                  Informasi berita yang dikelola untuk website yayasan.
                </p>
              </div>

              <button
                type="button"
                onClick={fetchNews}
                disabled={isLoading}
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#e5e8e2] px-4 py-2 text-xs font-semibold text-[#526157] transition hover:bg-[#f2f5f0] disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={isLoading ? "animate-spin" : ""}
                />
                {isLoading ? "Memuat..." : "Refresh"}
              </button>
            </div>

            <div className="border-b border-[#e5e8e2] bg-[#fcfcfa] p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="news-search"
                    className="mb-2 block text-xs font-semibold text-[#59665e]"
                  >
                    Cari Berita
                  </label>
                  <div className="relative">
                    <Search
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9ca59e]"
                    />
                    <input
                      id="news-search"
                      type="search"
                      value={searchQuery}
                      onChange={(event) => setSearchQuery(event.target.value)}
                      placeholder="Cari judul, ringkasan, atau isi berita..."
                      className={`${inputClass} pl-11`}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="news-category"
                    className="mb-2 block text-xs font-semibold text-[#59665e]"
                  >
                    Filter Kategori
                  </label>
                  <select
                    id="news-category"
                    value={categoryFilter}
                    onChange={(event) =>
                      setCategoryFilter(event.target.value)
                    }
                    className={inputClass}
                  >
                    <option value="Semua Kategori">Semua Kategori</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="news-status"
                    className="mb-2 block text-xs font-semibold text-[#59665e]"
                  >
                    Filter Status
                  </label>
                  <select
                    id="news-status"
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    className={inputClass}
                  >
                    <option value="Semua Status">Semua Status</option>
                    <option value="Draft">Draft</option>
                    <option value="Dipublikasikan">Dipublikasikan</option>
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <p className="text-xs text-[#6b756f]">
                  Menampilkan{" "}
                  <span className="font-bold text-[#153f32]">
                    {filteredNews.length}
                  </span>{" "}
                  dari{" "}
                  <span className="font-bold text-[#153f32]">
                    {news.length}
                  </span>{" "}
                  berita
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#153f32] hover:text-[#b18d42]"
                >
                  <X size={14} />
                  Reset Filter
                </button>
              </div>
            </div>

            <div className="divide-y divide-[#edf0eb]">
              {isLoading ? (
                <div className="flex flex-col items-center px-6 py-16 text-center text-sm text-[#6b756f]">
                  <LoaderCircle className="mb-3 animate-spin" size={24} />
                  Memuat data berita dari Supabase...
                </div>
              ) : filteredNews.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2ed] text-[#153f32]">
                    {news.length === 0 ? (
                      <Newspaper size={25} />
                    ) : (
                      <Search size={25} />
                    )}
                  </div>

                  <h3 className="mt-4 font-semibold text-[#153f32]">
                    {news.length === 0
                      ? "Belum Ada Berita"
                      : "Berita Tidak Ditemukan"}
                  </h3>

                  <p className="mt-1 text-sm text-[#6b756f]">
                    {news.length === 0
                      ? "Silakan tambahkan berita terbaru yayasan."
                      : "Coba ubah kata kunci atau filter pencarian."}
                  </p>

                  {news.length === 0 ? (
                    <button
                      type="button"
                      onClick={openAddModal}
                      className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-[#153f32] px-5 py-2 text-sm font-semibold !text-white hover:bg-[#102f26]"
                    >
                      <Plus size={16} />
                      Tambah Berita
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-5 text-sm font-semibold text-[#153f32] hover:text-[#b18d42]"
                    >
                      Reset Pencarian
                    </button>
                  )}
                </div>
              ) : (
                filteredNews.map((item, index) => (
                  <article
                    key={item.id}
                    className="p-5 transition hover:bg-[#fcfcfa] sm:p-6"
                  >
                    <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
                      <div className="flex min-w-0 flex-1 gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf2ed] text-sm font-bold text-[#153f32]">
                          {String(index + 1).padStart(2, "0")}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="break-words text-sm font-bold leading-6 text-[#153f32] sm:text-base">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-xs font-semibold text-[#b18d42]">
                            {item.category}
                          </p>
                          <p className="mt-2 text-xs text-[#8a948d]">
                            Tanggal artikel: {formatDate(item.date)}
                          </p>

                          <div className="mt-3 grid gap-3 rounded-xl bg-[#f7f8f5] p-3 text-xs sm:grid-cols-2">
                            <div>
                              <p className="font-semibold text-[#59665e]">
                                <Clock size={12} className="mr-1 inline" />
                                Diunggah
                              </p>
                              <p className="mt-1 text-[#6b756f]">
                                {formatDateTime(item.uploaded_at)}
                              </p>
                            </div>

                            <div>
                              <p className="font-semibold text-[#59665e]">
                                <CalendarDays
                                  size={12}
                                  className="mr-1 inline"
                                />
                                Dipublikasikan
                              </p>
                              <p className="mt-1 text-[#6b756f]">
                                {item.published_at
                                  ? formatDateTime(item.published_at)
                                  : "Belum dipublikasikan"}
                              </p>
                            </div>

                            <div className="sm:col-span-2">
                              <p className="font-semibold text-[#59665e]">
                                Terakhir diperbarui
                              </p>
                              <p className="mt-1 text-[#6b756f]">
                                {formatDateTime(item.updated_at)}
                              </p>
                            </div>
                          </div>

                          {item.excerpt && (
                            <p className="mt-3 max-w-2xl whitespace-pre-line break-words text-sm leading-6 text-[#6b756f]">
                              {item.excerpt}
                            </p>
                          )}

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                item.status === "Dipublikasikan"
                                  ? "bg-green-50 text-green-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {item.status}
                            </span>

                            <span className="rounded-full bg-[#f2f4f0] px-3 py-1.5 text-xs font-medium text-[#59665e]">
                              {item.image_url
                                ? "Sampul tersedia"
                                : "Belum ada sampul"}
                            </span>

                            <span className="rounded-full bg-[#f2f4f0] px-3 py-1.5 text-xs font-medium text-[#59665e]">
                              {getImageUrls(item).filter(Boolean).length} dari
                              3 foto
                            </span>
                          </div>
                        </div>
                      </div>

                      {item.image_url && (
                        <div className="w-full shrink-0 overflow-hidden rounded-xl border border-[#e5e8e2] sm:max-w-[150px] xl:w-[150px]">
                          <img
                            src={item.image_url}
                            alt={`Sampul ${item.title}`}
                            loading="lazy"
                            className="aspect-video w-full object-cover"
                          />
                        </div>
                      )}

                      <div className="flex w-full flex-wrap gap-2 border-t border-[#edf0eb] pt-4 xl:w-auto xl:shrink-0 xl:justify-end xl:border-0 xl:pt-0">
                        <button
                          type="button"
                          onClick={() => toggleStatus(item)}
                          disabled={processingId !== null}
                          className="inline-flex min-h-10 flex-1 items-center justify-center whitespace-nowrap rounded-lg border border-[#dce4dc] bg-white px-3 py-2 text-xs font-semibold text-[#526157] transition hover:border-[#153f32] hover:bg-[#f2f5f0] disabled:opacity-50 sm:flex-none sm:px-4"
                        >
                          {processingId === item.id
                            ? "Memproses..."
                            : item.status === "Dipublikasikan"
                              ? "Jadikan Draft"
                              : "Publikasikan"}
                        </button>

                        <button
                          type="button"
                          onClick={() => setPreviewNews(item)}
                          disabled={processingId !== null}
                          className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-[#e5e8e2] bg-white px-4 py-2 text-xs font-semibold text-[#526157] transition hover:bg-[#f2f5f0] disabled:opacity-50 sm:flex-none"
                        >
                          <Eye size={14} />
                          Preview
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          disabled={processingId !== null}
                          className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-[#edf2ed] px-4 py-2 text-xs font-semibold !text-[#153f32] transition hover:bg-[#dfe9df] disabled:opacity-50 sm:flex-none"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          disabled={processingId !== null}
                          className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-xs font-semibold !text-red-600 transition hover:bg-red-100 disabled:opacity-50 sm:flex-none"
                        >
                          <Trash2 size={14} />
                          Hapus
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          </section>

          <footer className="border-t border-[#e2e7e1] pt-5 text-center text-xs text-[#929b94]">
            © 2026 Yayasan Cakrawala Garda Indonesia. Administrator Panel.
          </footer>
        </div>
      </section>

      {/* PREVIEW BERITA */}
      {previewNews && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#102f26]/70 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setPreviewNews(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="news-preview-title"
            className="my-auto max-h-[94dvh] w-full max-w-4xl overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#e5e8e2] bg-white px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#b18d42]">
                  Pratinjau Berita
                </p>
                <h2
                  id="news-preview-title"
                  className="mt-1 font-bold text-[#153f32]"
                >
                  Tampilan Artikel
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setPreviewNews(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2f4f0] text-[#59665e] hover:bg-red-50 hover:text-red-600"
                aria-label="Tutup preview"
              >
                <X size={19} />
              </button>
            </div>

            <article>
              <div className="bg-[#153f32] px-5 py-10 text-white sm:px-10 sm:py-16">
                <span className="inline-block rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-[#d8b76a]">
                  {previewNews.category}
                </span>

                <h1 className="mt-6 max-w-3xl break-words text-2xl font-bold leading-tight sm:text-4xl">
                  {previewNews.title}
                </h1>

                <p className="mt-5 text-sm text-white/65">
                  {formatDate(previewNews.date)}
                </p>

                <div className="mt-4">
                  <span
                    className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                      previewNews.status === "Dipublikasikan"
                        ? "bg-green-100 text-green-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {previewNews.status}
                  </span>
                </div>
              </div>

              <div className="mx-auto max-w-3xl px-5 py-8 sm:px-10 sm:py-10">
                {previewNews.image_url && (
                  <figure className="mb-8 overflow-hidden rounded-2xl">
                    <img
                      src={previewNews.image_url}
                      alt={`Foto utama ${previewNews.title}`}
                      className="max-h-[500px] w-full object-cover"
                    />
                    <figcaption className="mt-2 text-center text-xs text-[#8a948d]">
                      Foto Utama
                    </figcaption>
                  </figure>
                )}

                <div className="mb-8 grid gap-3 rounded-xl border border-[#e5e8e2] bg-[#fcfcfa] p-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-[#8a948d]">
                      Tanggal dan jam upload
                    </p>
                    <p className="mt-1 font-medium text-[#153f32]">
                      {formatDateTime(previewNews.uploaded_at)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#8a948d]">
                      Tanggal dan jam publikasi
                    </p>
                    <p className="mt-1 font-medium text-[#153f32]">
                      {previewNews.published_at
                        ? formatDateTime(previewNews.published_at)
                        : "Belum dipublikasikan"}
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-xs font-semibold text-[#8a948d]">
                      Terakhir diperbarui
                    </p>
                    <p className="mt-1 font-medium text-[#153f32]">
                      {formatDateTime(previewNews.updated_at)}
                    </p>
                  </div>
                </div>

                {renderArticleBody(previewNews)}
              </div>
            </article>

            <div className="sticky bottom-0 flex flex-col-reverse justify-between gap-3 border-t border-[#e5e8e2] bg-white px-5 py-4 sm:flex-row sm:items-center sm:px-6">
              <p className="text-xs text-[#8a948d]">
                Ini adalah pratinjau tampilan artikel.
              </p>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    const item = previewNews;
                    setPreviewNews(null);
                    openEditModal(item);
                  }}
                  className="min-h-10 rounded-lg border border-[#e5e8e2] px-4 py-2.5 text-xs font-semibold text-[#153f32] hover:bg-[#f2f5f0]"
                >
                  Edit Berita
                </button>

                <button
                  type="button"
                  onClick={() => setPreviewNews(null)}
                  className="min-h-10 rounded-lg bg-[#153f32] px-5 py-2.5 text-xs font-semibold !text-white hover:bg-[#102f26]"
                >
                  Tutup Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FORM TAMBAH / EDIT */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#102f26]/60 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="news-form-title"
            className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#e5e8e2] px-5 py-5 sm:px-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#b18d42]">
                  Manajemen Berita
                </p>
                <h2
                  id="news-form-title"
                  className="mt-2 text-xl font-bold text-[#153f32]"
                >
                  {editingId !== null ? "Edit Berita" : "Tambah Berita"}
                </h2>
                <p className="mt-1 text-sm text-[#6b756f]">
                  Lengkapi informasi berita sesuai urutan.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={isSaving}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2f4f0] text-[#6b756f] hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                aria-label="Tutup"
              >
                <X size={19} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="max-h-[calc(94dvh-90px)] space-y-6 overflow-y-auto overscroll-contain p-5 sm:p-8"
            >
              {pageError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {pageError}
                </div>
              )}

              {/* JUDUL */}
              <div>
                <label
                  htmlFor="news-title"
                  className="mb-2 block text-sm font-semibold text-[#26332e]"
                >
                  Judul Berita <span className="text-red-500">*</span>
                </label>
                <input
                  id="news-title"
                  required
                  maxLength={200}
                  value={formData.title}
                  onChange={(event) =>
                    setFormData({ ...formData, title: event.target.value })
                  }
                  placeholder="Masukkan judul berita"
                  className={inputClass}
                />
              </div>

              {/* KATEGORI DAN TANGGAL */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="news-form-category"
                    className="mb-2 block text-sm font-semibold text-[#26332e]"
                  >
                    Kategori
                  </label>
                  <select
                    id="news-form-category"
                    value={formData.category}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        category: event.target.value,
                      })
                    }
                    className={inputClass}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="news-date"
                    className="mb-2 block text-sm font-semibold text-[#26332e]"
                  >
                    Tanggal Artikel
                  </label>
                  <input
                    id="news-date"
                    type="date"
                    value={formData.date}
                    onChange={(event) =>
                      setFormData({ ...formData, date: event.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {/* 1. FOTO UTAMA */}
              <ImageUploadField
                index={0}
                label="1. Foto Utama"
                description="Foto utama wajib diunggah dan akan menjadi sampul berita."
                required
                preview={imagePreviews[0]}
                error={imageErrors[0]}
                disabled={isSaving}
                inputRef={(element) => {
                  fileInputRefs.current[0] = element;
                }}
                onChange={(event) => handleImageChange(0, event)}
                onRemove={() => removeImage(0)}
                onChoose={() => fileInputRefs.current[0]?.click()}
              />

              {/* 2. RINGKASAN */}
              <div>
                <label
                  htmlFor="news-excerpt"
                  className="mb-2 block text-sm font-semibold text-[#26332e]"
                >
                  2. Ringkasan Berita{" "}
                  <span className="font-normal text-[#929b94]">
                    (Opsional)
                  </span>
                </label>
                <textarea
                  id="news-excerpt"
                  rows={3}
                  maxLength={500}
                  value={formData.excerpt}
                  onChange={(event) =>
                    setFormData({ ...formData, excerpt: event.target.value })
                  }
                  placeholder="Tuliskan ringkasan singkat berita..."
                  className={`${inputClass} resize-y`}
                />
                <p className="mt-1 text-right text-xs text-[#929b94]">
                  {formData.excerpt.length}/500
                </p>
              </div>

              {/* 3. ISI BERITA */}
              <div>
                <label
                  htmlFor="news-content"
                  className="mb-2 block text-sm font-semibold text-[#26332e]"
                >
                  3. Isi Berita <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="news-content"
                  required
                  rows={7}
                  value={formData.content}
                  onChange={(event) =>
                    setFormData({ ...formData, content: event.target.value })
                  }
                  placeholder="Tuliskan isi berita utama secara lengkap..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              {/* 4. FOTO TAMBAHAN */}
              <ImageUploadField
                index={1}
                label="4. Foto Tambahan"
                description="Foto tambahan pertama untuk melengkapi isi berita. Bagian ini boleh dikosongkan."
                preview={imagePreviews[1]}
                error={imageErrors[1]}
                disabled={isSaving}
                inputRef={(element) => {
                  fileInputRefs.current[1] = element;
                }}
                onChange={(event) => handleImageChange(1, event)}
                onRemove={() => removeImage(1)}
                onChoose={() => fileInputRefs.current[1]?.click()}
              />

              {/* 5. ISI BERITA 1 */}
              <div>
                <label
                  htmlFor="news-content-1"
                  className="mb-2 block text-sm font-semibold text-[#26332e]"
                >
                  5. Isi Berita 1{" "}
                  <span className="font-normal text-[#929b94]">
                    (Opsional)
                  </span>
                </label>
                <textarea
                  id="news-content-1"
                  rows={6}
                  value={formData.content_1}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      content_1: event.target.value,
                    })
                  }
                  placeholder="Lanjutkan isi berita setelah foto tambahan..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              {/* 6. FOTO TAMBAHAN 1 */}
              <ImageUploadField
                index={2}
                label="6. Foto Tambahan 1"
                description="Foto tambahan kedua untuk melengkapi isi berita. Bagian ini boleh dikosongkan."
                preview={imagePreviews[2]}
                error={imageErrors[2]}
                disabled={isSaving}
                inputRef={(element) => {
                  fileInputRefs.current[2] = element;
                }}
                onChange={(event) => handleImageChange(2, event)}
                onRemove={() => removeImage(2)}
                onChoose={() => fileInputRefs.current[2]?.click()}
              />

              {/* 7. ISI BERITA 2 */}
              <div>
                <label
                  htmlFor="news-content-2"
                  className="mb-2 block text-sm font-semibold text-[#26332e]"
                >
                  7. Isi Berita 2{" "}
                  <span className="font-normal text-[#929b94]">
                    (Opsional)
                  </span>
                </label>
                <textarea
                  id="news-content-2"
                  rows={6}
                  value={formData.content_2}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      content_2: event.target.value,
                    })
                  }
                  placeholder="Tuliskan bagian akhir atau lanjutan isi berita..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              {/* 8. TOMBOL KEMBALI */}
              <div className="flex flex-col-reverse gap-3 border-t border-[#e5e8e2] pt-5 sm:flex-row sm:justify-between">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSaving}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#e5e8e2] px-5 py-3 text-sm font-semibold text-[#59665e] transition hover:bg-[#f7f7f2] disabled:opacity-50"
                >
                  <ArrowLeft size={16} />
                  8. Kembali
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#153f32] px-5 py-3 text-sm font-semibold !text-white transition hover:bg-[#102f26] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  {isSaving
                    ? "Menyimpan..."
                    : editingId !== null
                      ? "Simpan Perubahan"
                      : "Tambah Berita"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

type ImageUploadFieldProps = {
  index: number;
  label: string;
  description: string;
  required?: boolean;
  preview: string | null;
  error: string;
  disabled: boolean;
  inputRef: (element: HTMLInputElement | null) => void;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
  onChoose: () => void;
};

function ImageUploadField({
  label,
  description,
  required = false,
  preview,
  error,
  disabled,
  inputRef,
  onChange,
  onRemove,
  onChoose,
}: ImageUploadFieldProps) {
  return (
    <div className="rounded-xl border border-[#e5e8e2] bg-[#fcfcfa] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#26332e]">
          {label}{" "}
          {required && <span className="text-red-500">*</span>}
        </p>

        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
            required
              ? "bg-[#edf2ed] text-[#153f32]"
              : "bg-gray-100 text-gray-500"
          }`}
        >
          {required ? "Wajib" : "Opsional"}
        </span>
      </div>

      <p className="mb-3 text-xs leading-5 text-[#8a948d]">
        {description}
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={onChange}
        className="hidden"
        aria-label={`Pilih ${label}`}
      />

      {preview ? (
        <div className="relative overflow-hidden rounded-xl border border-[#e5e8e2]">
          <img
            src={preview}
            alt={`Preview ${label}`}
            className="aspect-video max-h-64 w-full object-cover"
          />

          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            className="absolute right-3 top-3 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold !text-white shadow-sm transition hover:bg-red-700 disabled:opacity-50"
          >
            Hapus Foto
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-[#cbd6cb] bg-white px-4 py-7 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf2ed] text-[#153f32]">
            <Images size={22} />
          </div>

          <p className="mt-3 text-xs text-[#8a948d]">Belum ada foto</p>

          <button
            type="button"
            onClick={onChoose}
            disabled={disabled}
            className="mt-3 inline-flex min-h-10 items-center justify-center rounded-lg bg-[#153f32] px-5 py-2 text-xs font-semibold !text-white transition hover:bg-[#102f26] disabled:opacity-50"
          >
            Pilih Foto
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-600">
          {error}
        </p>
      )}

      <p className="mt-2 text-xs text-[#929b94]">
        Format JPEG, PNG, atau WebP. Maksimal 5 MB.
      </p>
    </div>
  );
}