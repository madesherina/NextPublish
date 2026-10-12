<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            // Administrator
            'manage users',
            'manage settings',
            'view dashboard',
            // Creator
            'create content',
            'edit content',
            'delete content',
            'submit content',
            'view own content',
            // Verifikator
            'view review queue',
            'approve content',
            'request revision',
            'view verification history',
            // Publisher
            'view publish queue',
            'publish content',
            'schedule publish',
            'view publish history',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate([
                'name' => $permission,
            ]);
        }

        // Administrator
        $administrator = Role::findByName('Administrator');

        $administrator->givePermissionTo([
            'manage users',
            'manage settings',
            'view dashboard',
        ]);

        // Creator
        $creator = Role::findByName('Creator');

        $creator->givePermissionTo([
            'create content',
            'edit content',
            'delete content',
            'submit content',
            'view own content',
        ]);

        // Verifikator
        $verifikator = Role::findByName('Verifikator');

        $verifikator->givePermissionTo([
            'view review queue',
            'approve content',
            'request revision',
            'view verification history',
        ]);

        // Publisher
        $publisher = Role::findByName('Publisher');

        $publisher->givePermissionTo([
            'view publish queue',
            'publish content',
            'schedule publish',
            'view publish history',
        ]);
    }
}
