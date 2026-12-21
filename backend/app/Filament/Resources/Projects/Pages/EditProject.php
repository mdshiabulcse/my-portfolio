<?php

namespace App\Filament\Resources\Projects\Pages;

use App\Filament\Resources\Projects\ProjectResource;
use Filament\Actions\Action;
use Filament\Actions\DeleteAction;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\EditRecord;
use Filament\Support\Icons\Heroicon;

class EditProject extends EditRecord
{
    protected static string $resource = ProjectResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('toggle')
                ->label(fn () => $this->record->is_published ? 'Disable' : 'Enable')
                ->icon(fn () => $this->record->is_published ? Heroicon::OutlinedEyeSlash : Heroicon::OutlinedEye)
                ->color(fn () => $this->record->is_published ? 'gray' : 'success')
                ->requiresConfirmation(fn () => (bool) $this->record->is_published)
                ->modalDescription('The project will be hidden on the website until you enable it again.')
                ->action(function () {
                    $enabled = ! $this->record->is_published;
                    $this->record->update(['is_published' => $enabled]);
                    $this->refreshFormData(['is_published']);

                    Notification::make()
                        ->title($enabled ? 'Project enabled' : 'Project disabled')
                        ->body($enabled ? 'It is visible on the website again.' : 'It is now hidden from the website.')
                        ->success()->send();
                }),
            DeleteAction::make(),
        ];
    }
}
