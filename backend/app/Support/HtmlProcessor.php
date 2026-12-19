<?php

namespace App\Support;

use DOMDocument;
use DOMElement;
use DOMNode;

/**
 * Small DOM-based allowlist HTML sanitizer + heading-id / table-of-contents builder.
 * UTF-8 safe (Bengali, CJK).
 */
class HtmlProcessor
{
    private const ALLOWED_TAGS = [
        'p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'b', 'em', 'i', 'u', 's', 'sub', 'sup', 'mark',
        'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'a', 'img', 'figure', 'figcaption',
        'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'span', 'div', 'details', 'summary', 'small',
    ];

    /** Elements removed together with their content. */
    private const DROP_WITH_CONTENT = [
        'script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select',
        'link', 'meta', 'base', 'svg', 'math', 'noscript', 'template', 'frame', 'frameset', 'applet', 'audio', 'video',
    ];

    private const ALLOWED_ATTRS = [
        '*' => [],
        'a' => ['href', 'title', 'target', 'rel'],
        'img' => ['src', 'alt', 'title', 'width', 'height', 'loading'],
        'code' => ['class'],
        'pre' => ['class'],
        'th' => ['colspan', 'rowspan'],
        'td' => ['colspan', 'rowspan'],
        'ol' => ['start'],
        'h1' => ['id'], 'h2' => ['id'], 'h3' => ['id'], 'h4' => ['id'], 'h5' => ['id'], 'h6' => ['id'],
    ];

    /** Sanitize only. */
    public static function sanitize(?string $html): string
    {
        return self::process($html)['html'];
    }

    /**
     * @return array{html:string, toc:list<array{id:string,text:string,level:int}>}
     */
    public static function process(?string $html): array
    {
        $html = trim((string) $html);
        if ($html === '') {
            return ['html' => '', 'toc' => []];
        }

        $dom = new DOMDocument('1.0', 'UTF-8');
        $previous = libxml_use_internal_errors(true);
        $dom->loadHTML('<?xml encoding="UTF-8"><html><body>'.$html.'</body></html>', LIBXML_NONET | LIBXML_NOWARNING | LIBXML_NOERROR);
        libxml_clear_errors();
        libxml_use_internal_errors($previous);

        $body = $dom->getElementsByTagName('body')->item(0);
        if (! $body) {
            return ['html' => '', 'toc' => []];
        }

        self::clean($body);

        // Heading ids + toc
        $toc = [];
        $used = [];
        foreach (iterator_to_array($body->getElementsByTagName('*')) as $el) {
            if (! in_array($el->nodeName, ['h2', 'h3'], true)) {
                continue;
            }
            $text = trim(preg_replace('/\s+/u', ' ', $el->textContent));
            $base = self::slugify($text) ?: 'section';
            $id = $base;
            $i = 2;
            while (isset($used[$id])) {
                $id = $base.'-'.$i++;
            }
            $used[$id] = true;
            $el->setAttribute('id', $id);
            $toc[] = ['id' => $id, 'text' => $text, 'level' => (int) substr($el->nodeName, 1)];
        }

        $out = '';
        foreach ($body->childNodes as $child) {
            $out .= $dom->saveHTML($child);
        }

        return ['html' => trim($out), 'toc' => $toc];
    }

    /** Unicode-aware slug (keeps letters, marks and digits from any script). */
    public static function slugify(string $text): string
    {
        $text = mb_strtolower($text);
        $text = preg_replace('/[^\p{L}\p{M}\p{N}]+/u', '-', $text);

        return trim($text, '-');
    }

    private static function clean(DOMNode $node): void
    {
        foreach (iterator_to_array($node->childNodes) as $child) {
            if ($child->nodeType === XML_COMMENT_NODE || $child->nodeType === XML_PI_NODE || $child->nodeType === XML_CDATA_SECTION_NODE) {
                $node->removeChild($child);

                continue;
            }
            if (! $child instanceof DOMElement) {
                continue;
            }

            $name = strtolower($child->nodeName);

            if (in_array($name, self::DROP_WITH_CONTENT, true)) {
                $node->removeChild($child);

                continue;
            }

            self::clean($child); // children first

            if (! in_array($name, self::ALLOWED_TAGS, true)) {
                // unwrap unknown element, keep its (already cleaned) children
                while ($child->firstChild) {
                    $node->insertBefore($child->firstChild, $child);
                }
                $node->removeChild($child);

                continue;
            }

            self::cleanAttributes($child, $name);
        }
    }

    private static function cleanAttributes(DOMElement $el, string $name): void
    {
        $allowed = self::ALLOWED_ATTRS[$name] ?? self::ALLOWED_ATTRS['*'];
        foreach (iterator_to_array($el->attributes) as $attr) {
            $attrName = strtolower($attr->nodeName);
            if (! in_array($attrName, $allowed, true) || str_starts_with($attrName, 'on')) {
                $el->removeAttribute($attr->nodeName);

                continue;
            }
            if (in_array($attrName, ['href', 'src'], true) && ! self::safeUrl($attr->nodeValue, $attrName === 'src')) {
                $el->removeAttribute($attr->nodeName);
            }
            if ($attrName === 'class' && ! preg_match('/^[\w\- ]+$/', $attr->nodeValue)) {
                $el->removeAttribute('class');
            }
        }
        if ($name === 'a' && $el->getAttribute('target') === '_blank') {
            $el->setAttribute('rel', 'noopener noreferrer');
        }
        if ($name === 'img' && ! $el->hasAttribute('loading')) {
            $el->setAttribute('loading', 'lazy');
        }
    }

    private static function safeUrl(string $url, bool $isSrc): bool
    {
        $url = trim(preg_replace('/[\x00-\x20]+/', '', html_entity_decode($url, ENT_QUOTES | ENT_HTML5)));
        if ($url === '' || $url[0] === '#' || $url[0] === '/' || $url[0] === '?') {
            return true;
        }
        if (preg_match('/^([a-z][a-z0-9+.\-]*):/i', $url, $m)) {
            $allowed = $isSrc ? ['http', 'https'] : ['http', 'https', 'mailto', 'tel'];

            return in_array(strtolower($m[1]), $allowed, true);
        }

        return true; // relative
    }

    /** Reading time in whole minutes (min 1): Latin/Bengali etc. by words, CJK by characters. */
    public static function readingMinutes(?string $html): int
    {
        $text = html_entity_decode(strip_tags((string) $html), ENT_QUOTES | ENT_HTML5);
        $cjk = preg_match_all('/[\p{Han}\p{Hiragana}\p{Katakana}]/u', $text);
        $words = preg_match_all("/[\p{L}\p{M}\p{N}']+/u", preg_replace('/[\p{Han}\p{Hiragana}\p{Katakana}]/u', ' ', $text));

        $minutes = $words / config('portfolio.reading_wpm', 200) + $cjk / config('portfolio.reading_cpm', 400);

        return max(1, (int) ceil($minutes));
    }
}
