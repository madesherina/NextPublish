<?php
require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$user = App\Models\User::where('role', 'Verifikator')->first();
$token = $user->createToken('test')->plainTextToken;

$request = Illuminate\Http\Request::create('/api/v1/verifikator/contents?status=review', 'GET');
$request->headers->set('Authorization', 'Bearer ' . $token);
$request->headers->set('Accept', 'application/json');

$response = app()->handle($request);
echo "RESPONSE STATUS: " . $response->getStatusCode() . "\n";
echo "RESPONSE BODY: " . $response->getContent() . "\n";
