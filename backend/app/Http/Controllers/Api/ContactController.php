<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\ContactMessageMail;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class ContactController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'email' => ['required', 'email:rfc', 'max:255'],
            'message' => ['required', 'string', 'min:10', 'max:3000'],
            'website' => ['nullable', 'string', 'max:255'], // honeypot
        ]);

        $response = response()->json(['message' => "Thanks! I'll reply within 24 hours."], 201);

        // Honeypot filled: pretend success, store nothing.
        if (filled($data['website'] ?? null)) {
            return $response;
        }

        $message = Message::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'message' => $data['message'],
            'ip' => $request->ip(),
        ]);

        if ($to = config('portfolio.contact_mail_to')) {
            try {
                Mail::to($to)->send(new ContactMessageMail($message));
            } catch (Throwable $e) {
                Log::warning('Contact mail failed: '.$e->getMessage());
            }
        }

        return $response;
    }
}
