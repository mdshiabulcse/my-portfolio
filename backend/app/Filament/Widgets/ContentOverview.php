<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\Messages\MessageResource;
use App\Models\Message;
use App\Models\Post;
use App\Models\Project;
use App\Models\ResearchNote;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class ContentOverview extends StatsOverviewWidget
{
    protected static ?int $sort = -10;

    protected function getStats(): array
    {
        $unread = Message::query()->whereNull('read_at')->count();

        return [
            Stat::make('Projects', Project::published()->count())
                ->description(Project::count().' total'),
            Stat::make('Posts', Post::published()->count())
                ->description(Post::count().' total, '.Post::where('status', 'draft')->count().' drafts'),
            Stat::make('Research notes', ResearchNote::published()->count())
                ->description(ResearchNote::count().' total'),
            Stat::make('Unread messages', $unread)
                ->description($unread ? 'Open inbox' : 'All caught up')
                ->color($unread ? 'warning' : 'success')
                ->url(MessageResource::getUrl()),
        ];
    }
}
