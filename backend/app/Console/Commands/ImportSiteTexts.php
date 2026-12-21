<?php

namespace App\Console\Commands;

use App\Jobs\RevalidateFrontend;
use App\Models\SiteText;
use App\Support\IcuPlaceholders;
use App\Support\Locales;
use Illuminate\Console\Command;

class ImportSiteTexts extends Command
{
    protected $signature = 'site-texts:import {--path= : Directory with the frontend message files (default: config portfolio.messages_path)} {--force : Also clear all admin overrides}';

    protected $description = 'Import the frontend interface strings so they can be edited in the admin';

    public function handle(): int
    {
        $path = rtrim((string) ($this->option('path') ?: config('portfolio.messages_path')), '/\\');
        if (! is_dir($path)) {
            $this->error("Messages directory not found: {$path}");

            return self::FAILURE;
        }

        $flat = []; // key => [locale => string]
        foreach (Locales::codes() as $locale) {
            $file = "{$path}/{$locale}.json";
            if (! is_file($file)) {
                $this->warn("Missing {$locale}.json - skipped.");

                continue;
            }
            $data = json_decode((string) file_get_contents($file), true);
            if (! is_array($data)) {
                $this->error("Invalid JSON in {$file}");

                return self::FAILURE;
            }
            foreach ($this->flatten($data) as $key => $text) {
                $flat[$key][$locale] = $text;
            }
        }
        if ($flat === []) {
            $this->error('No messages found.');

            return self::FAILURE;
        }

        $created = $updated = $removed = $cleared = 0;

        SiteText::withoutEvents(function () use ($flat, &$created, &$updated, &$removed, &$cleared) {
            $existing = SiteText::query()->get()->keyBy('key');

            foreach ($flat as $key => $defaults) {
                $editable = ! collect($defaults)->contains(fn ($t) => IcuPlaceholders::isIcuComplex($t));
                $row = $existing->get($key) ?? new SiteText(['key' => $key]);
                $isNew = ! $row->exists;

                // Compare decoded values: MySQL normalises JSON key order, so isDirty() on the raw JSON would always differ.
                $current = is_array($row->default_value) ? $row->default_value : [];
                ksort($current);
                $wanted = $defaults;
                ksort($wanted);
                $changed = $isNew || $current !== $wanted || $row->editable !== $editable;

                $row->group = explode('.', $key)[0];
                $row->default_value = $defaults;
                $row->editable = $editable;
                if ($this->option('force') && $row->overrides() !== []) {
                    $row->value = null;
                    $changed = true;
                    $cleared++;
                }
                if ($changed) {
                    $row->save();
                    $isNew ? $created++ : $updated++;
                }
            }

            foreach ($existing as $key => $row) {
                if (! isset($flat[$key]) && $row->overrides() === []) {
                    $row->delete();
                    $removed++;
                }
            }
        });

        $kept = SiteText::query()->whereNotIn('key', array_keys($flat))->count();
        $this->info("Site texts imported: {$created} created, {$updated} updated, {$removed} removed"
            .($cleared ? ", {$cleared} overrides cleared" : '').($kept ? ", {$kept} obsolete kept (have overrides)" : '').'.');

        if ($created || $updated || $removed || $cleared) {
            RevalidateFrontend::dispatch(['texts']);
        }

        return self::SUCCESS;
    }

    /** @return array<string,string> */
    private function flatten(array $data, string $prefix = ''): array
    {
        $out = [];
        foreach ($data as $k => $v) {
            $key = $prefix === '' ? (string) $k : "{$prefix}.{$k}";
            if (is_array($v)) {
                $out += $this->flatten($v, $key);
            } elseif (is_string($v)) {
                $out[$key] = $v;
            }
        }

        return $out;
    }
}
