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

    // Where the frontend's message files live (source of the editable website texts).
    'messages_path' => env('MESSAGES_PATH', base_path('../frontend/messages')),

    'contact_mail_to' => env('CONTACT_MAIL_TO'),

    // Tracking defaults from the server environment. The admin's "Site settings → Tracking & analytics" win when filled in;
    // anything invalid is ignored (the ids are injected into scripts by the frontend).
    'tracking' => [
        'google_tag_id' => env('GOOGLE_TAG_ID'),
        'facebook_pixel_id' => env('FACEBOOK_PIXEL_ID'),
        'require_consent' => filter_var(env('TRACKING_REQUIRE_CONSENT', true), FILTER_VALIDATE_BOOLEAN),
    ],

    'admin' => [
        'name' => env('ADMIN_NAME', 'Admin'),
        'email' => env('ADMIN_EMAIL', 'admin@example.test'),
        'password' => env('ADMIN_PASSWORD', 'password'),
    ],

    // Words per minute used for reading time (CJK counted as characters per minute).
    'reading_wpm' => 200,
    'reading_cpm' => 400,
];
