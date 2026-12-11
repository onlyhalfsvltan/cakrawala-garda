
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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
  X,
  ImagePlus,
  Search,
  LoaderCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Cropper from "react-easy-crop";

type GalleryItem = {
  id: string;
  title: string;
  category: string;
  description: string | null;
  image_url: string;
  status: "Dipublikasikan" | "Draft";
  created_at?: string;
};

type SupabaseError = {
  message?: string;
  details?: string;
  hint?: string;
  code?: string;
};

type FormData = {
  title: string;
  category: string;
  description: string;
};

const BUCKET_NAME = "content-images";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

const categories = [
  "Sosial dan Kemasyarakatan",
  "Relawan dan Tanggap Bencana",
  "Pendidikan dan Pelatihan Kerja",
  "Pemberdayaan dan Pendampingan UMKM",
  "Kegiatan Yayasan Lainnya",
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

const emptyForm: FormData = {
  title: "",
  category: categories[0],
  description: "",
};

const inputClass =
  "w-full rounded-xl border border-[#e5e8e2] bg-white px-4 py-3 text-sm text-[#26332e] outline-none transition placeholder:text-[#9ca59e] focus:border-[#153f32] focus:ring-2 focus:ring-[#153f32]/10 disabled:cursor-not-allowed disabled:bg-[#f7f7f2]";

const buttonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18d42] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (error && typeof error === "object") {
    const value = error as SupabaseError;

    const messages = [
      value.message,
      value.details,
      value.hint,
      value.code ? `Kode: ${value.code}` : "",
    ].filter(Boolean);

    if (messages.length) {
      return messages.join(" | ");
    }
  }

  return "Terjadi kesalahan yang tidak diketahui.";
}

function getStoragePath(imageUrl: string): string | null {
  try {
    const url = new URL(imageUrl);
    const marker = `/storage/v1/object/public/${BUCKET_NAME}/`;
    const index = url.pathname.indexOf(marker);

    if (index === -1) {
      return null;
    }

    const path = url.pathname.slice(index + marker.length);
    return path ? decodeURIComponent(path) : null;
  } catch {
    return null;
  }
}

async function createCroppedImage(
  imageSrc: string,
  pixelCrop: { x: number; y: number; width: number; height: number },
  originalFile: File
): Promise<File> {
  const imageElement = new Image();

  await new Promise<void>((resolve, reject) => {
    imageElement.onload = () => resolve();
    imageElement.onerror = () =>
      reject(new Error("Gambar tidak dapat dibaca untuk dipotong."));
    imageElement.src = imageSrc;
  });

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(pixelCrop.width);
  canvas.height = Math.round(pixelCrop.height);

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Browser tidak mendukung proses pemotongan gambar.");
  }

  context.drawImage(
    imageElement,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    canvas.width,
    canvas.height
  );

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) =>
        result
          ? resolve(result)
          : reject(new Error("Gagal menghasilkan gambar hasil crop.")),
      "image/jpeg",
      0.92
    );
  });

  const baseName = originalFile.name.replace(/\.[^.]+$/, "") || "galeri";

  return new File([blob], `${baseName}-crop.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });
}

export default function AdminGalleryPage() {
  const pathname = usePathname();
  const supabase = useMemo(() => createClient(), []);

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState("");

  const [adminName, setAdminName] = useState("Administrator");
  const [adminRole, setAdminRole] = useState("Admin Yayasan");
  const [adminAvatarUrl, setAdminAvatarUrl] = useState<string | null>(null);
  const [adminAvatarError, setAdminAvatarError] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [image, setImage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState("");

  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropSource, setCropSource] = useState("");
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [cropAspect, setCropAspect] = useState<number>(4 / 3);
  const [originalAspect, setOriginalAspect] = useState<number>(4 / 3);
  const [customAspectWidth, setCustomAspectWidth] = useState(5);
  const [customAspectHeight, setCustomAspectHeight] = useState(4);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [applyingCrop, setApplyingCrop] = useState(false);

  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("Semua Kategori");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const imageRef = useRef("");
  const cropSourceRef = useRef("");

  // Mencatat aktivitas administrator.
  // Kegagalan pencatatan tidak membatalkan proses utama galeri.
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
          category: "Galeri",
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

  const fetchGallery = useCallback(async (clearError = true) => {
    setLoading(true);

    if (clearError) {
      setErrorMessage("");
    }

    try {
      const { data, error } = await supabase
        .from("galleries")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        throw error;
      }

      setGallery((data ?? []) as GalleryItem[]);
    } catch (error) {
      console.error("Gagal mengambil data galeri:", error);

      setErrorMessage(
        `Gagal mengambil data galeri: ${getErrorMessage(error)}`
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    void fetchGallery();
  }, [fetchGallery]);

  // Mengambil nama dan role administrator terbaru.
  useEffect(() => {
    let active = true;

    async function getAdminInfo() {
      try {
        const response = await fetch("/api/admin/role", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (!response.ok) {
          return;
        }

        const data = await response.json();

        if (!active) {
          return;
        }

        setAdminName(
          typeof data.name === "string" && data.name.trim()
            ? data.name.trim()
            : "Administrator"
        );

        setAdminRole(
          data.isSuperAdmin ? "Super Admin" : "Admin Yayasan"
        );
      } catch (error) {
        console.error(
          "Gagal mengambil informasi administrator:",
          error
        );
      }
    }

    void getAdminInfo();

    return () => {
      active = false;
    };
  }, []);

  // Mengambil foto dan nama profil administrator.
  // Endpoint mengembalikan data profil di dalam properti "profile".
  useEffect(() => {
    let active = true;

    async function getAdminProfile() {
      try {
        const response = await fetch("/api/admin/profile", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
        });

        if (!response.ok) {
          return;
        }

        const data = await response.json();
        const profile = data.profile;

        if (!active) {
          return;
        }

        const avatar =
          typeof profile?.avatar_url === "string" &&
          profile.avatar_url.trim()
            ? profile.avatar_url.trim()
            : null;

        setAdminAvatarUrl(avatar);
        setAdminAvatarError(false);

        if (
          typeof profile?.full_name === "string" &&
          profile.full_name.trim()
        ) {
          setAdminName(profile.full_name.trim());
        }
      } catch (error) {
        console.error(
          "Gagal mengambil profil administrator:",
          error
        );
      }
    }

    void getAdminProfile();

    return () => {
      active = false;
    };
  }, []);

  // Sinkronisasi URL preview dengan ref.
  useEffect(() => {
    imageRef.current = image;
  }, [image]);

  useEffect(() => {
    cropSourceRef.current = cropSource;
  }, [cropSource]);

  // Bersihkan seluruh URL sementara saat komponen dilepas.
  useEffect(() => {
    return () => {
      if (imageRef.current.startsWith("blob:")) {
        URL.revokeObjectURL(imageRef.current);
      }

      if (cropSourceRef.current.startsWith("blob:")) {
        URL.revokeObjectURL(cropSourceRef.current);
      }
    };
  }, []);

  const revokePreview = () => {
    if (imageRef.current.startsWith("blob:")) {
      URL.revokeObjectURL(imageRef.current);
    }

    imageRef.current = "";
  };

  const revokeCropSource = () => {
    if (cropSourceRef.current.startsWith("blob:")) {
      URL.revokeObjectURL(cropSourceRef.current);
    }

    cropSourceRef.current = "";
    setCropSource("");
  };

  const closeModal = useCallback(() => {
    if (saving) {
      return;
    }

    revokePreview();
    revokeCropSource();

    setCropFile(null);
    setCropModalOpen(false);
    setCroppedAreaPixels(null);

    setEditingId(null);
    setFormData(emptyForm);
    setImage("");
    setSelectedFile(null);
    setImageError("");
    setIsModalOpen(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [saving]);

  useEffect(() => {
    if (!isModalOpen) {
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    modalRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isModalOpen, saving, closeModal]);

  useEffect(() => {
    if (!sidebarOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen]);

  const publishedCount = useMemo(
    () =>
      gallery.filter((item) => item.status === "Dipublikasikan").length,
    [gallery]
  );

  const filteredGallery = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase("id-ID");

    return gallery.filter((item) => {
      const title = (item.title ?? "").toLocaleLowerCase("id-ID");
      const category = item.category ?? "";

      return (
        title.includes(keyword) &&
        (filterCategory === "Semua Kategori" ||
          category === filterCategory)
      );
    });
  }, [gallery, search, filterCategory]);

  const resetForm = () => {
    revokePreview();
    revokeCropSource();

    setEditingId(null);
    setFormData(emptyForm);
    setImage("");
    setSelectedFile(null);
    setImageError("");
    setCropModalOpen(false);
    setCropFile(null);
    setCroppedAreaPixels(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const openAddModal = () => {
    if (saving || busyId) {
      return;
    }

    setErrorMessage("");
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (item: GalleryItem) => {
    if (saving || busyId) {
      return;
    }

    setErrorMessage("");
    resetForm();
    setEditingId(item.id);

    setFormData({
      title: item.title ?? "",
      category: item.category ?? categories[0],
      description: item.description ?? "",
    });

    setImage(item.image_url ?? "");
    setIsModalOpen(true);
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError(
        "Format gambar yang didukung: JPG, PNG, WebP, dan AVIF."
      );
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setImageError("Ukuran gambar maksimal 5 MB.");
      event.target.value = "";
      return;
    }

    revokeCropSource();

    const sourceUrl = URL.createObjectURL(file);
    cropSourceRef.current = sourceUrl;

    const probe = new Image();

    probe.onload = () => {
      const ratio = probe.naturalWidth / probe.naturalHeight;

      if (Number.isFinite(ratio) && ratio > 0) {
        setOriginalAspect(ratio);
        setCropAspect(ratio);
      }
    };

    probe.onerror = () => {
      revokeCropSource();
      setCropFile(null);
      setCropModalOpen(false);
      setImageError("File gambar tidak dapat dibaca.");
    };

    probe.src = sourceUrl;

    setCropSource(sourceUrl);
    setCropFile(file);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setCropModalOpen(true);
    setImageError("");
    event.target.value = "";
  };

  const handleCropComplete = useCallback(
    (
      _: unknown,
      croppedPixels: {
        x: number;
        y: number;
        width: number;
        height: number;
      }
    ) => {
      setCroppedAreaPixels(croppedPixels);
    },
    []
  );

  const cancelCrop = () => {
    revokeCropSource();

    setCropFile(null);
    setCroppedAreaPixels(null);
    setCropModalOpen(false);
  };

  const applyCrop = async () => {
    if (
      !cropSource ||
      !cropFile ||
      !croppedAreaPixels ||
      applyingCrop
    ) {
      return;
    }

    setApplyingCrop(true);

    try {
      const croppedFile = await createCroppedImage(
        cropSource,
        croppedAreaPixels,
        cropFile
      );

      revokePreview();

      const previewUrl = URL.createObjectURL(croppedFile);

      imageRef.current = previewUrl;
      setSelectedFile(croppedFile);
      setImage(previewUrl);
      setImageError("");

      revokeCropSource();

      setCropFile(null);
      setCroppedAreaPixels(null);
      setCropModalOpen(false);
    } catch (error) {
      setImageError(getErrorMessage(error));
      cancelCrop();
    } finally {
      setApplyingCrop(false);
    }
  };

  const removeImage = () => {
    revokePreview();

    setImage("");
    setSelectedFile(null);
    setImageError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const uploadImage = async (file: File, userId: string) => {
    const safeFileName =
      file.name
        .normalize("NFKD")
        .replace(/[^a-zA-Z0-9.-]/g, "-")
        .replace(/-+/g, "-")
        .slice(-100) || "image";

    const filePath = `galeri/${userId}/${crypto.randomUUID()}-${safeFileName}`;

    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (error) {
      throw new Error(
        `Gagal mengunggah foto: ${getErrorMessage(error)}`
      );
    }

    if (!data?.path) {
      throw new Error(
        "Upload berhasil, tetapi lokasi file tidak ditemukan."
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(data.path);

    if (!publicUrlData?.publicUrl) {
      await supabase.storage.from(BUCKET_NAME).remove([data.path]);

      throw new Error("URL publik gambar tidak berhasil dibuat.");
    }

    return {
      url: publicUrlData.publicUrl,
      path: data.path,
    };
  };

  const removeStorageFile = async (
    imageUrl: string
  ): Promise<boolean> => {
    const path = getStoragePath(imageUrl);

    if (!path) {
      return true;
    }

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([path]);

    if (error) {
      console.error(
        "Gagal menghapus file Storage:",
        getErrorMessage(error)
      );

      setErrorMessage(
        `Data berhasil diproses, tetapi file gambar gagal dihapus: ${getErrorMessage(error)}`
      );

      return false;
    }

    return true;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (saving || busyId) {
      return;
    }

    const title = formData.title.trim();

    if (!title) {
      setErrorMessage("Judul foto wajib diisi.");
      return;
    }

    if (!image) {
      setImageError("Silakan pilih foto terlebih dahulu.");
      return;
    }

    setErrorMessage("");
    setSaving(true);

    let uploadedImageUrl: string | null = null;
    let databaseSaved = false;
    let storageWarning = "";

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw new Error(
          `Gagal memeriksa sesi login: ${getErrorMessage(userError)}`
        );
      }

      if (!user) {
        throw new Error(
          "Sesi login tidak ditemukan. Silakan login kembali."
        );
      }

      let imageUrl = image;

      if (selectedFile) {
        const uploaded = await uploadImage(selectedFile, user.id);
        imageUrl = uploaded.url;
        uploadedImageUrl = uploaded.url;
      }

      if (editingId) {
        const currentItem = gallery.find(
          (item) => item.id === editingId
        );

        const { error } = await supabase
          .from("galleries")
          .update({
            title,
            category: formData.category,
            description: formData.description.trim() || null,
            image_url: imageUrl,
            updated_at: new Date().toISOString(),
          })
          .eq("id", editingId);

        if (error) {
          throw new Error(
            `Gagal memperbarui database: ${getErrorMessage(error)}`
          );
        }

        databaseSaved = true;

        if (
          selectedFile &&
          currentItem?.image_url &&
          currentItem.image_url !== imageUrl
        ) {
          const removed = await removeStorageFile(
            currentItem.image_url
          );

          if (!removed) {
            storageWarning =
              "Data galeri berhasil diperbarui, tetapi foto lama gagal dihapus dari Storage.";
          }
        }

        await recordAdminActivity(
          "Mengedit foto galeri",
          `Memperbarui foto "${title}" dengan kategori ${formData.category}.`
        );
      } else {
        const { error } = await supabase.from("galleries").insert({
          title,
          category: formData.category,
          description: formData.description.trim() || null,
          image_url: imageUrl,
          status: "Draft",
          created_by: user.id,
        });

        if (error) {
          throw new Error(
            `Gagal menyimpan ke database: ${getErrorMessage(error)}`
          );
        }

        databaseSaved = true;

        await recordAdminActivity(
          "Menambahkan foto galeri",
          `Menambahkan foto baru "${title}" dengan kategori ${formData.category} sebagai Draft.`
        );
      }

      resetForm();
      setIsModalOpen(false);

      await fetchGallery(false);

      if (storageWarning) {
        setErrorMessage(storageWarning);
      }
    } catch (error) {
      console.error("Gagal menyimpan galeri:", error);

      if (uploadedImageUrl && !databaseSaved) {
        const path = getStoragePath(uploadedImageUrl);

        if (path) {
          const { error: cleanupError } = await supabase.storage
            .from(BUCKET_NAME)
            .remove([path]);

          if (cleanupError) {
            console.error(
              "Gagal membersihkan file upload sementara:",
              getErrorMessage(cleanupError)
            );
          }
        }
      }

      setErrorMessage(
        `Gagal menyimpan galeri: ${getErrorMessage(error)}`
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (item: GalleryItem) => {
    if (busyId || saving) {
      return;
    }

    const newStatus =
      item.status === "Dipublikasikan"
        ? "Draft"
        : "Dipublikasikan";

    setBusyId(item.id);
    setErrorMessage("");

    try {
      const { error } = await supabase
        .from("galleries")
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id);

      if (error) {
        throw error;
      }

      await recordAdminActivity(
        newStatus === "Dipublikasikan"
          ? "Mempublikasikan foto galeri"
          : "Mengubah foto galeri menjadi Draft",
        `Mengubah status foto "${item.title}" dari ${item.status} menjadi ${newStatus}.`
      );

      setGallery((current) =>
        current.map((entry) =>
          entry.id === item.id
            ? { ...entry, status: newStatus }
            : entry
        )
      );
    } catch (error) {
      console.error("Gagal mengubah status:", error);

      setErrorMessage(
        `Gagal mengubah status: ${getErrorMessage(error)}`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: GalleryItem) => {
    if (busyId || saving) {
      return;
    }

    const confirmed = window.confirm(
      `Yakin ingin menghapus foto "${item.title}" dari galeri?`
    );

    if (!confirmed) {
      return;
    }

    setBusyId(item.id);
    setErrorMessage("");

    try {
      const { error } = await supabase
        .from("galleries")
        .delete()
        .eq("id", item.id);

      if (error) {
        throw error;
      }

      await recordAdminActivity(
        "Menghapus foto galeri",
        `Menghapus foto "${item.title}" dari kategori ${item.category}.`
      );

      setGallery((current) =>
        current.filter((entry) => entry.id !== item.id)
      );

      await removeStorageFile(item.image_url);
    } catch (error) {
      console.error("Gagal menghapus data galeri:", error);

      setErrorMessage(
        `Gagal menghapus foto: ${getErrorMessage(error)}`
      );
    } finally {
      setBusyId(null);
    }
  };

  const adminInitial =
    adminName.trim().charAt(0).toUpperCase() || "A";

  return (
    <main className="min-h-screen bg-[#f7f7f2]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      <aside
        id="admin-sidebar"
        aria-label="Menu administrator"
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
          aria-label="Navigasi admin"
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
                      aria-current={active ? "page" : undefined}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a] ${
                        active
                          ? "bg-[#d8b76a] text-[#102f26] shadow-sm"
                          : "text-white/75 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon size={18} strokeWidth={1.9} />
                      <span>{item.label}</span>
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
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d8b76a]"
          >
            <ExternalLink size={17} />
            <span>Lihat Website</span>
          </Link>

          <form action="/admin/logout" method="POST">
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
            >
              <span className="text-lg leading-none">↪</span>
              <span>Keluar dari Admin</span>
            </button>
          </form>

          <p className="mt-4 border-t border-white/10 pt-4 text-[10px] text-white/35">
            © 2026 Cakrawala Garda Indonesia
          </p>
        </div>
      </aside>

      <section className="min-w-0 lg:pl-72">
        <div className="mx-auto max-w-[1440px] space-y-7 px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
          {/* HEADER */}
          <header className="flex items-center justify-between gap-3 sm:gap-4">
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka menu navigasi"
                aria-controls="admin-sidebar"
                aria-expanded={sidebarOpen}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#e5e8e2] bg-white text-[#153f32] transition hover:bg-[#f4f6f3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#153f32] lg:hidden"
              >
                <Menu size={21} />
              </button>

              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                  Administrator Panel
                </p>

                <h1 className="mt-1 text-xl font-bold text-[#153f32] sm:text-2xl">
                  Kelola Galeri
                </h1>
              </div>
            </div>

            {/* ADMIN PROFILE */}
            <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#e5e8e2] bg-[#153f32] text-sm font-bold uppercase text-[#d8b76a]">
                {adminAvatarUrl && !adminAvatarError ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={adminAvatarUrl}
                    alt="Foto profil administrator"
                    onError={() => setAdminAvatarError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  adminInitial
                )}
              </div>

              <div className="hidden min-w-0 sm:block">
                <p className="max-w-[160px] truncate text-sm font-bold text-[#153f32] md:max-w-[200px]">
                  {adminName}
                </p>

                <p className="text-xs text-[#929b94]">
                  {adminRole}
                </p>
              </div>
            </div>
          </header>

          {errorMessage && (
            <div
              role="alert"
              aria-live="assertive"
              className="break-words rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700"
            >
              <div className="flex items-start justify-between gap-3">
                <p>{errorMessage}</p>

                <button
                  type="button"
                  onClick={() => setErrorMessage("")}
                  aria-label="Tutup pesan error"
                  className="shrink-0 text-red-500 transition hover:text-red-700"
                >
                  <X size={17} />
                </button>
              </div>
            </div>
          )}

          <section className="flex flex-col justify-between gap-5 rounded-2xl border border-[#e5e8e2] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b18d42]">
                Dokumentasi Yayasan
              </p>

              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#153f32] sm:text-3xl">
                Galeri Kegiatan
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#6b756f]">
                Kelola foto dan dokumentasi aktivitas yayasan.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              disabled={saving || Boolean(busyId)}
              className={`${buttonClass} shrink-0 bg-[#153f32] text-white shadow-sm hover:bg-[#102f26]`}
            >
              <ImagePlus size={17} />
              Tambah Foto
            </button>
          </section>

          <section
            aria-label="Statistik galeri"
            className="grid gap-4 sm:grid-cols-3"
          >
            {[
              {
                label: "Total Foto",
                value: gallery.length,
                note: "Seluruh dokumentasi galeri",
                icon: <Images size={19} />,
                style: "bg-[#edf2ed] text-[#153f32]",
              },
              {
                label: "Dipublikasikan",
                value: publishedCount,
                note: "Tampil di website",
                icon: <span className="text-lg">✓</span>,
                style: "bg-green-50 text-green-700",
              },
              {
                label: "Draft",
                value: gallery.length - publishedCount,
                note: "Belum dipublikasikan",
                icon: <span className="text-lg">◷</span>,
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

                <p className="mt-4 text-3xl font-bold text-[#153f32]">
                  {stat.value}
                </p>

                <p className="mt-1 text-xs text-[#8a948d]">
                  {stat.note}
                </p>
              </div>
            ))}
          </section>

          <section
            aria-label="Filter galeri"
            className="flex flex-col gap-3 rounded-2xl border border-[#e5e8e2] bg-white p-5 sm:flex-row"
          >
            <div className="relative min-w-0 flex-1">
              <Search
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9ca59e]"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari foto berdasarkan judul..."
                aria-label="Cari foto berdasarkan judul"
                className={`${inputClass} pl-11`}
              />
            </div>

            <select
              value={filterCategory}
              onChange={(event) => setFilterCategory(event.target.value)}
              aria-label="Filter kategori galeri"
              className={`${inputClass} sm:max-w-[270px]`}
            >
              <option value="Semua Kategori">Semua Kategori</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </section>

          <section className="overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white shadow-sm">
            <div className="border-b border-[#e5e8e2] px-6 py-5 sm:px-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#153f32]">
                    Dokumentasi Galeri
                  </h2>

                  <p className="mt-1 text-sm text-[#6b756f]">
                    Foto kegiatan dan aktivitas yayasan.
                  </p>
                </div>

                <span className="rounded-full bg-[#edf2ed] px-3 py-1.5 text-xs font-semibold text-[#153f32]">
                  {filteredGallery.length} foto
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              {loading ? (
                <div
                  className="flex items-center justify-center gap-3 px-4 py-16 text-sm text-[#6b756f]"
                  role="status"
                >
                  <LoaderCircle size={18} className="animate-spin" />
                  Memuat data galeri...
                </div>
              ) : filteredGallery.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredGallery.map((item) => {
                    const itemBusy = busyId === item.id;

                    return (
                      <article
                        key={item.id}
                        className="group overflow-hidden rounded-2xl border border-[#e5e8e2] bg-white transition hover:-translate-y-1 hover:shadow-md"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden bg-[#edf2ed]">
                          {item.image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.image_url}
                              alt={
                                item.title ||
                                "Dokumentasi kegiatan yayasan"
                              }
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full flex-col items-center justify-center text-[#8a948d]">
                              <Images size={36} />
                              <span className="mt-2 text-xs">
                                Foto belum tersedia
                              </span>
                            </div>
                          )}

                          <span
                            className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                              item.status === "Dipublikasikan"
                                ? "bg-green-100 text-green-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>

                        <div className="p-4">
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#b18d42]">
                            {item.category || "Tanpa kategori"}
                          </p>

                          <h3 className="mt-2 min-h-12 break-words text-sm font-bold leading-6 text-[#153f32]">
                            {item.title || "Tanpa judul"}
                          </h3>

                          <p className="mt-2 min-h-10 whitespace-pre-line break-words text-xs leading-5 text-[#6b756f]">
                            {item.description ||
                              "Belum ada deskripsi foto."}
                          </p>

                          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#edf0eb] pt-4">
                            <button
                              type="button"
                              disabled={Boolean(busyId) || saving}
                              onClick={() => openEditModal(item)}
                              className={`${buttonClass} min-h-10 rounded-lg bg-[#edf2ed] px-3 py-2 text-xs text-[#153f32] hover:bg-[#dfe9df]`}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              disabled={Boolean(busyId) || saving}
                              onClick={() => void handleDelete(item)}
                              className={`${buttonClass} min-h-10 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 hover:bg-red-100`}
                            >
                              {itemBusy ? "Memproses..." : "Hapus"}
                            </button>

                            <button
                              type="button"
                              disabled={Boolean(busyId) || saving}
                              onClick={() => void toggleStatus(item)}
                              className={`${buttonClass} col-span-2 min-h-10 rounded-lg border border-[#dce4dc] bg-white px-3 py-2 text-xs text-[#526157] hover:border-[#153f32] hover:bg-[#f2f5f0] hover:text-[#153f32]`}
                            >
                              {itemBusy
                                ? "Memproses..."
                                : item.status === "Dipublikasikan"
                                  ? "Jadikan Draft"
                                  : "Publikasikan"}
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="px-4 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2ed] text-[#153f32]">
                    <Images size={26} />
                  </div>

                  <h3 className="mt-4 font-semibold text-[#153f32]">
                    {gallery.length === 0
                      ? "Belum Ada Foto Galeri"
                      : "Foto Tidak Ditemukan"}
                  </h3>

                  <p className="mt-1 text-sm text-[#6b756f]">
                    {gallery.length === 0
                      ? "Tambahkan foto dokumentasi pertama yayasan."
                      : "Coba gunakan kata kunci atau kategori lainnya."}
                  </p>

                  {gallery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setFilterCategory("Semua Kategori");
                      }}
                      className="mt-4 text-sm font-semibold text-[#153f32] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18d42]"
                    >
                      Reset Pencarian
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </section>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#102f26]/60 p-3 backdrop-blur-sm sm:p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-modal-title"
            aria-describedby="gallery-modal-description"
            tabIndex={-1}
            className="my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-xl overflow-y-auto overscroll-contain rounded-2xl bg-white shadow-2xl outline-none sm:max-h-[calc(100dvh-2rem)]"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-[#e5e8e2] bg-white px-6 py-5 sm:px-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#b18d42]">
                  Manajemen Galeri
                </p>

                <h2
                  id="gallery-modal-title"
                  className="mt-2 text-xl font-bold text-[#153f32]"
                >
                  {editingId ? "Edit Foto Galeri" : "Tambah Foto Galeri"}
                </h2>

                <p
                  id="gallery-modal-description"
                  className="mt-1 text-sm text-[#6b756f]"
                >
                  Lengkapi informasi dokumentasi yayasan.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Tutup dialog"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2f4f0] text-[#6b756f] transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b18d42]"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-6 sm:p-8"
            >
              <div>
                <label
                  htmlFor="gallery-title"
                  className="mb-2 block text-sm font-semibold text-[#26332e]"
                >
                  Judul Foto <span className="text-red-600">*</span>
                </label>

                <input
                  id="gallery-title"
                  required
                  maxLength={150}
                  value={formData.title}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                  placeholder="Contoh: Kegiatan Bakti Sosial"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="gallery-category"
                  className="mb-2 block text-sm font-semibold text-[#26332e]"
                >
                  Kategori
                </label>

                <select
                  id="gallery-category"
                  value={formData.category}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      category: event.target.value,
                    }))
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
                  htmlFor="gallery-description"
                  className="mb-2 block text-sm font-semibold text-[#26332e]"
                >
                  Deskripsi
                </label>

                <textarea
                  id="gallery-description"
                  rows={3}
                  maxLength={1000}
                  value={formData.description}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Tuliskan keterangan foto..."
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-1 text-right text-xs text-[#8a948d]">
                  {formData.description.length}/1000
                </p>
              </div>

              <div>
                <label
                  htmlFor="gallery-image"
                  className="mb-2 block text-sm font-semibold text-[#26332e]"
                >
                  Foto Galeri <span className="text-red-600">*</span>
                </label>

                <input
                  ref={fileInputRef}
                  id="gallery-image"
                  type="file"
                  accept={ALLOWED_IMAGE_TYPES.join(",")}
                  onChange={handleImageChange}
                  className="hidden"
                  aria-label="Pilih foto galeri"
                />

                {!image ? (
                  <div className="rounded-xl border border-dashed border-[#cbd6cb] bg-[#f9faf7] p-6 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#edf2ed] text-[#153f32]">
                      <ImagePlus size={25} />
                    </div>

                    <p className="mt-3 text-sm font-semibold text-[#153f32]">
                      Unggah Foto Galeri
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#6b756f]">
                      JPG, PNG, WebP, atau AVIF. Maksimal 5 MB.
                    </p>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={saving}
                      className={`${buttonClass} mt-4 min-h-10 bg-[#153f32] px-5 py-2 text-white hover:bg-[#102f26]`}
                    >
                      Pilih Foto
                    </button>
                  </div>
                ) : (
                  <div className="relative overflow-hidden rounded-xl border border-[#e5e8e2]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image}
                      alt="Pratinjau foto galeri"
                      className="aspect-video max-h-64 w-full bg-[#f7f7f2] object-contain"
                    />

                    <button
                      type="button"
                      onClick={removeImage}
                      disabled={saving}
                      className="absolute right-3 top-3 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-50"
                    >
                      Hapus Foto
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={saving}
                      className="absolute bottom-3 right-3 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#153f32] shadow-sm transition hover:bg-[#f2f4f0] disabled:opacity-50"
                    >
                      Ganti Foto
                    </button>
                  </div>
                )}

                {imageError && (
                  <p
                    role="alert"
                    className="mt-2 text-xs font-medium text-red-600"
                  >
                    {imageError}
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[#e5e8e2] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className={`${buttonClass} border border-[#e5e8e2] text-[#59665e] hover:bg-[#f7f7f2]`}
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className={`${buttonClass} bg-[#153f32] text-white hover:bg-[#102f26]`}
                >
                  {saving && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}

                  {saving
                    ? "Menyimpan..."
                    : editingId
                      ? "Simpan Perubahan"
                      : "Tambah Foto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {cropModalOpen && cropSource && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#102f26]/80 p-3 backdrop-blur-sm sm:p-5">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-crop-title"
            className="flex max-h-[95dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between gap-4 border-b border-[#e5e8e2] px-5 py-4 sm:px-7">
              <div>
                <h2
                  id="gallery-crop-title"
                  className="font-bold text-[#153f32]"
                >
                  Sesuaikan Gambar
                </h2>

                <p className="mt-1 text-xs text-[#6b756f]">
                  Geser gambar dan atur zoom untuk menentukan area yang digunakan.
                </p>
              </div>

              <button
                type="button"
                onClick={cancelCrop}
                disabled={applyingCrop}
                aria-label="Batalkan crop"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f2f4f0] text-[#6b756f] hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </header>

            <div className="relative min-h-[260px] flex-1 bg-[#18231e] sm:min-h-[380px]">
              <Cropper
                image={cropSource}
                crop={crop}
                zoom={zoom}
                aspect={cropAspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={handleCropComplete}
                restrictPosition={false}
                showGrid
              />
            </div>

            <div className="space-y-4 border-t border-[#e5e8e2] px-5 py-4 sm:px-7">
              <div>
                <p className="mb-2 text-xs font-semibold text-[#526157]">
                  Rasio gambar
                </p>

                <div className="flex flex-wrap gap-2">
                  {[
                    { label: "Asli", value: originalAspect },
                    { label: "1:1", value: 1 },
                    { label: "4:5", value: 4 / 5 },
                    { label: "3:4", value: 3 / 4 },
                    { label: "9:16", value: 9 / 16 },
                    { label: "4:3", value: 4 / 3 },
                    { label: "3:2", value: 3 / 2 },
                    { label: "16:9", value: 16 / 9 },
                  ].map((ratio) => {
                    const active = cropAspect === ratio.value;

                    return (
                      <button
                        key={ratio.label}
                        type="button"
                        onClick={() => setCropAspect(ratio.value)}
                        className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                          active
                            ? "border-[#153f32] bg-[#153f32] text-white"
                            : "border-[#dce4dc] bg-white text-[#526157] hover:border-[#153f32]"
                        }`}
                      >
                        {ratio.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3">
                  <p className="mb-2 text-xs font-semibold text-[#526157]">
                    Rasio custom (lebar : tinggi)
                  </p>

                  <div className="flex items-center gap-2">
                    <input
                      aria-label="Lebar rasio custom"
                      type="number"
                      min={1}
                      max={100}
                      value={customAspectWidth}
                      onChange={(event) => {
                        const value = Math.max(
                          1,
                          Math.min(100, Number(event.target.value) || 1)
                        );

                        setCustomAspectWidth(value);
                        setCropAspect(value / customAspectHeight);
                      }}
                      className="w-20 rounded-lg border border-[#dce4dc] px-3 py-2 text-sm text-[#26332e] outline-none focus:border-[#153f32]"
                    />

                    <span className="text-sm text-[#8a948d]">:</span>

                    <input
                      aria-label="Tinggi rasio custom"
                      type="number"
                      min={1}
                      max={100}
                      value={customAspectHeight}
                      onChange={(event) => {
                        const value = Math.max(
                          1,
                          Math.min(100, Number(event.target.value) || 1)
                        );

                        setCustomAspectHeight(value);
                        setCropAspect(customAspectWidth / value);
                      }}
                      className="w-20 rounded-lg border border-[#dce4dc] px-3 py-2 text-sm text-[#26332e] outline-none focus:border-[#153f32]"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setCropAspect(
                          customAspectWidth / customAspectHeight
                        )
                      }
                      className="rounded-lg bg-[#edf2ed] px-3 py-2 text-xs font-semibold text-[#153f32] hover:bg-[#dfe9df]"
                    >
                      Terapkan
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#526157]">
                  <label htmlFor="gallery-crop-zoom">Zoom</label>
                  <span>{zoom.toFixed(1)}x</span>
                </div>

                <input
                  id="gallery-crop-zoom"
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(event) =>
                    setZoom(Number(event.target.value))
                  }
                  className="w-full accent-[#153f32]"
                />
              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={cancelCrop}
                  disabled={applyingCrop}
                  className={`${buttonClass} border border-[#e5e8e2] text-[#59665e] hover:bg-[#f7f7f2]`}
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={() => void applyCrop()}
                  disabled={applyingCrop || !croppedAreaPixels}
                  className={`${buttonClass} bg-[#153f32] text-white hover:bg-[#102f26]`}
                >
                  {applyingCrop && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}

                  {applyingCrop ? "Memproses..." : "Terapkan Crop"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
