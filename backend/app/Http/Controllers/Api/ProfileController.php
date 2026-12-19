<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProfileResource;
use App\Models\Certification;
use App\Models\Education;
use App\Models\Experience;
use App\Models\Language;
use App\Models\Profile;
use App\Models\SkillGroup;
use App\Models\Testimonial;

class ProfileController extends Controller
{
    public function __invoke(): ProfileResource
    {
        $profile = Profile::query()->first() ?? new Profile(['name' => '']);

        $profile->setRelation('experiences', Experience::query()->orderBy('sort_order')->orderByDesc('start')->get());
        $profile->setRelation('skills', SkillGroup::query()->orderBy('sort_order')->get());
        $profile->setRelation('education', Education::query()->orderBy('sort_order')->get());
        $profile->setRelation('certifications', Certification::query()->orderBy('sort_order')->get());
        $profile->setRelation('languages', Language::query()->orderBy('sort_order')->get());
        $profile->setRelation('testimonials', Testimonial::query()->orderBy('sort_order')->get());

        return new ProfileResource($profile);
    }
}
