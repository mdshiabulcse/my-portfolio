<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class RevalidateFrontend implements ShouldQueue
{
    use Queueable;

    public int $tries = 1;

    /** @param  list<string>  $tags */
    public function __construct(public array $tags)
    {
        $this->tags = array_values(array_unique($tags));
        $this->afterCommit();
    }

    public function handle(): void
    {
        $url = config('portfolio.frontend_url');
        $secret = config('portfolio.revalidate_secret');

        if (! config('portfolio.revalidate_enabled') || blank($url) || blank($secret) || $this->tags === []) {
            return;
        }

        try {
            $response = Http::withToken($secret)
                ->timeout(3)
                ->connectTimeout(3)
                ->acceptJson()
                ->asJson()
                ->post($url.'/api/revalidate', ['tags' => $this->tags]);

            if ($response->failed()) {
                Log::warning('Frontend revalidation failed', ['status' => $response->status(), 'tags' => $this->tags]);
            }
        } catch (Throwable $e) {
            Log::warning('Frontend revalidation error: '.$e->getMessage(), ['tags' => $this->tags]);
        }
    }
}
