<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Crypt;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $administrator = User::firstOrCreate(
            ['email' => 'administrator@nexpublish.com'],
            [
                'name' => 'Administrator',
                'password' => 'password123',
                'encrypted_password' => Crypt::encryptString('password123'),
            ]
        );

        $administrator->syncRoles(['Administrator']);

        $creator = User::firstOrCreate(
            ['email' => 'creator@nexpublish.com'],
            [
                'name' => 'Creator',
                'password' => 'password123',
                'encrypted_password' => Crypt::encryptString('password123'),
            ]
        );

        $creator->syncRoles(['Creator']);

        $verifikator = User::firstOrCreate(
            ['email' => 'verifikator@nexpublish.com'],
            [
                'name' => 'Verifikator',
                'password' => 'password123',
                'encrypted_password' => Crypt::encryptString('password123'),
            ]
        );

        $verifikator->syncRoles(['Verifikator']);

        $publisher = User::firstOrCreate(
            ['email' => 'publisher@nexpublish.com'],
            [
                'name' => 'Publisher',
                'password' => 'password123',
                'encrypted_password' => Crypt::encryptString('password123'),
            ]
        );

        $publisher->syncRoles(['Publisher']);
    }
}
