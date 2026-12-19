<?php

namespace App\Http\Resources;

use App\Models\Post;
use App\Models\Project;
use App\Models\ResearchNote;
use App\Support\HtmlProcessor;
use App\Support\Locales;

class ProfileResource extends BaseResource
{
    public function toArray($request): array
    {
        $p = $this->resource;

        return [
            'name' => $p->name,
            'headline' => $this->t('headline') ?? '',
            'tagline' => $this->t('tagline') ?? '',
            'tagline_secondary' => $this->t('tagline_secondary') ?? '',
            'intro' => $this->t('intro') ?? '',
            'summary' => $this->t('summary') ?? '',
            'story' => HtmlProcessor::sanitize($this->t('story')),
            'location' => $p->location,
            'email' => $p->email,
            'avatar_url' => $p->avatarUrl(),
            'cv_url' => $p->cvUrl(),
            'available_for_work' => (bool) $p->available_for_work,
            'years_experience' => (int) $p->years_experience,
            'socials' => array_values($p->socials ?? []),
            'stats' => Locales::pickInItems($p->stats, ['label']),
            'facts' => Locales::pickInItems($p->facts, ['label']),
            'experiences' => $p->getRelation('experiences')->map(fn ($e) => [
                'id' => $e->id,
                'company' => $e->company,
                'role' => $e->translate('role') ?? '',
                'location' => $e->location,
                'start' => $e->start,
                'end' => $e->end,
                'description' => $e->translate('description') ?? '',
            ])->values(),
            'skills' => $p->getRelation('skills')->map(fn ($s) => [
                'group' => $s->translate('name') ?? '',
                'items' => array_values($s->items ?? []),
            ])->values(),
            'education' => $p->getRelation('education')->map(fn ($e) => [
                'degree' => $e->translate('degree') ?? '',
                'institution' => $e->institution,
                'period' => $e->period,
            ])->values(),
            'certifications' => $p->getRelation('certifications')->map(fn ($c) => [
                'title' => $c->translate('title') ?? '',
                'issuer' => $c->issuer,
                'period' => $c->period,
            ])->values(),
            'languages' => $p->getRelation('languages')->map(fn ($l) => [
                'name' => $l->translate('name') ?? '',
                'level' => $l->translate('level') ?? '',
            ])->values(),
            'testimonials' => $p->getRelation('testimonials')->map(fn ($t) => [
                'id' => $t->id,
                'name' => $t->name,
                'role' => $t->role,
                'quote' => $t->translate('quote') ?? '',
            ])->values(),
            'counts' => [
                'projects' => Project::published()->count(),
                'posts' => Post::published()->count(),
                'research' => ResearchNote::published()->count(),
            ],
            ...$this->localeMeta(),
            'updated_at' => $this->iso($p->updated_at),
        ];
    }
}
