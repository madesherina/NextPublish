<?php

namespace App\Http\Controllers;

/**
 * Base Controller (Kelas Induk Controller)
 * 
 * Mengapa file ini tampak kosong?
 * 1. File ini adalah "abstract class" (kelas induk/fondasi), BUKAN controller yang melayani request secara langsung.
 * 2. Controller yang sebenarnya menghubungkan frontend dan backend adalah "anak-anaknya" (child classes)
 *    yang berada di subfolder `Api/` (seperti AuthController, ContentController, dll) 
 *    yang memiliki sintaks: `class ContentController extends Controller`.
 * 3. Di Laravel 11, kelas induk ini dibuat sangat ramping. Jika di kemudian hari Anda ingin 
 *    membuat fungsi bersama (misalnya standarisasi format respon JSON) yang bisa digunakan 
 *    oleh SEMUA controller, fungsi tersebut dapat diletakkan di dalam kelas ini.
 */
abstract class Controller
{
    // Tempat meletakkan fungsi/logika bersama untuk seluruh controller (opsional)
}

