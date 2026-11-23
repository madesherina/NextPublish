/**
 * HALAMAN PROFIL CREATOR (/creator/profile)
 * ---------------------------------------------------------------
 * Menu "Profil" di Header mengarah ke `${basePath}/profile`.
 * Untuk Creator, halaman profilnya sudah ada di /creator/settings,
 * jadi di sini kita cukup memakai ulang (re-export) komponen tersebut
 * agar tidak terjadi error 404 dan tidak ada kode yang dobel.
 */
export { default } from "../settings/page";
