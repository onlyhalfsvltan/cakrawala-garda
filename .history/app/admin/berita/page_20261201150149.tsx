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
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type News = {
  id: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  content: string;
  image_url: string | null;
  status: "Dipublikasikan" | "Draft";
};

type NewsForm = {
  title: string;
  category: string;
  date: string;
  excerpt: string;
  content: string;
};

const emptyForm: NewsForm = {
  title: "",
  category: "Sosial",
  date: "",
  excerpt: "",
  content: "",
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
      {
        label: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "KONTEN WEBSITE",
    items: [
      {
        label: "Kelola Agenda",
        href: "/admin/agenda",
        icon: CalendarDays,
      },
      {
        label: "Kelola Berita",
        href: "/admin/berita",
        icon: Newspaper,
      },
      {
        label: "Kelola Galeri",
        href: "/admin/galeri",
        icon: Images,
      },
    ],
  },
  {
    title: "MANAJEMEN",
    items: [
      {
        label: "Data Anggota",
        href: "/admin/anggota",
        icon: UserRound,
      },
      {
        label: "Data Donasi",
        href: "/admin/donasi",
        icon: Wallet,
      },
    ],
  },
];

const inputClass =
  "w-full rounded-xl border border-[#e5e8e2] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#9ca59e] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10";

const BUCKET_NAME = "content-images";

function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset();

  return new Date(now.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
}

function formatDate(date: string) {
  if (!date) return "Tanggal belum ditentukan";

  return new Date(`${date}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getStoragePath(imageUrl: string | null) {
  if (!imageUrl) return null;

  const marker = `/storage/v1/object/public/${BUCKET_NAME}/`;
  const index = imageUrl.indexOf(marker);

  if (index === -1) return null;

  return imageUrl
    .slice(index + marker.length)
    .split("?")[0]
    .split("/")
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    })
    .join("/");
}

export default function AdminNewsPage() {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [supabase] = useState(() => createClient());

  const [news, setNews] = useState<News[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua Kategori");
  const [statusFilter, setStatusFilter] = useState("Semua Status");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewNews, setPreviewNews] = useState<News | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<NewsForm>(emptyForm);
  const [coverImage, setCoverImage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  // MENGAMBIL DATA BERITA
  const fetchNews = useCallback(async () => {
    setIsLoading(true);
    setPageError("");

    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      setPageError(`Gagal mengambil data berita: ${error.message}`);
      setNews([]);
    } else {
      setNews((data ?? []) as News[]);
    }

    setIsLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  // STATISTIK
  const publishedCount = news.filter(
    (item) => item.status === "Dipublikasikan"
  ).length;

  const draftCount = news.length - publishedCount;

  // FILTER DAN PENCARIAN
  const filteredNews = news.filter((item) => {
    const query = searchQuery.toLowerCase().trim();

    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.excerpt.toLowerCase().includes(query) ||
      item.content.toLowerCase().includes(query);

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

  // TAMBAH BERITA
  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      ...emptyForm,
      date: getLocalDate(),
    });
    setCoverImage("");
    setSelectedFile(null);
    setImageError("");
    setPageError("");
    setIsModalOpen(true);
  };

  // EDIT BERITA
  const openEditModal = (item: News) => {
    setEditingId(item.id);

    setFormData({
      title: item.title,
      category: item.category,
      date: item.date,
      excerpt: item.excerpt,
      content: item.content,
    });

    setCoverImage(item.image_url ?? "");
    setSelectedFile(null);
    setImageError("");
    setPageError("");
    setIsModalOpen(true);
  };

  // PILIH GAMBAR
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("File harus berupa gambar.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("Ukuran gambar maksimal 5 MB.");
      e.target.value = "";
      return;
    }

    if (coverImage.startsWith("blob:")) {
      URL.revokeObjectURL(coverImage);
    }

    setSelectedFile(file);
    setCoverImage(URL.createObjectURL(file));
    setImageError("");
    e.target.value = "";
  };

  // HAPUS GAMBAR DARI FORM
  const removeImage = () => {
    if (coverImage.startsWith("blob:")) {
      URL.revokeObjectURL(coverImage);
    }

    setCoverImage("");
    setSelectedFile(null);
    setImageError("");
  };

  // TUTUP MODAL
  const closeModal = () => {
    if (coverImage.startsWith("blob:")) {
      URL.revokeObjectURL(coverImage);
    }

    setIsModalOpen(false);
    setEditingId(null);
    setFormData(emptyForm);
    setCoverImage("");
    setSelectedFile(null);
    setImageError("");
  };

  // UPLOAD GAMBAR
  const uploadImage = async (file: File, userId: string) => {
    const safeFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");

    const filePath = `berita/${userId}/${crypto.randomUUID()}-${safeFileName}`;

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