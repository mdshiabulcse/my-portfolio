<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PageSeo;
use App\Support\Locales;
use Illuminate\Http\JsonResponse;

class SeoController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $locale = Locales::current();
        $data = [];
        foreach (PageSeo::query()->orderBy('id')->get() as $row) {
            if (! array_key_exists($row->page, PageSeo::PAGES)) {
                continue;
            }
            if ($entry = $row->toLocaleArray($locale)) {
                $data[$row->page] = $entry;
            }
        }

        // (object) so an empty result encodes as {} and not [].
        return response()->json(['data' => (object) $data]);
    }
}
