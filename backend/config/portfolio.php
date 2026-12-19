<?php

return [
    // Supported locales. Keys are codes, values are native names (used in admin tabs).
    'locales' => [
        'en' => 'English',
        'bn' => 'বাংলা',
        'fr' => 'Français',
        'es' => 'Español',
        'zh' => '中文',
        'ja' => '日本語',
    ],

    'default_locale' => 'en',

    'frontend_url' => rtrim((string) env('FRONTEND_URL', 'http://localhost:3000'), '/'),
    'revalidate_secret' => env('REVALIDATE_SECRET'),
    'revalidate_enabled' => true,

    'contact_mail_to' => env('CONTACT_MAIL_TO'),

    'admin' => [
        'name' => env('ADMIN_NAME', 'Admin'),
        'email' => env('ADMIN_EMAIL', 'admin@example.test'),
        'password' => env('ADMIN_PASSWORD', 'password'),
    ],

    // Words per minute used for reading time (CJK counted as characters per minute).
    'reading_wpm' => 200,
    'reading_cpm' => 400,
];
