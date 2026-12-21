<?php

namespace App\Filament\Resources\SiteTexts\Pages;

use App\Filament\Resources\SiteTexts\SiteTextResource;
use Filament\Actions\Action;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\EditRecord;

class EditSiteText extends EditRecord
{
    protected static string $resource = SiteTextResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Action::make('reset')->label('Reset to default')->color('danger')
                ->visible(fn () => $this->record->editable)
                ->requiresConfirmation()
                ->modalDescription('All overrides of this text (every language) will be removed and the default text is used again.')
                ->action(function () {
                    $this->record->update(['value' => null]);
                    $this->refreshFormData(['value']);
                    Notification::make()->title('Reset to default')->success()->send();
                }),
        ];
    }

    protected function getFormActions(): array
    {
        return $this->record->editable ? parent::getFormActions() : [$this->getCancelFormAction()];
    }

    protected function beforeSave(): void
    {
        if (! $this->record->editable) {
            $this->halt();
        }
    }

    protected function mutateFormDataBeforeSave(array $data): array
    {
        $clean = array_filter(
            is_array($data['value'] ?? null) ? $data['value'] : [],
            fn ($v) => is_string($v) && trim($v) !== '',
        );
        $data['value'] = $clean === [] ? null : $clean;

        return $data;
    }
}
