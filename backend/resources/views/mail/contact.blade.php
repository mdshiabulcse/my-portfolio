New message via your portfolio contact form

Name:  {{ $contact->name }}
Email: {{ $contact->email }}
Sent:  {{ $contact->created_at->toDayDateTimeString() }} UTC

{{ $contact->message }}
