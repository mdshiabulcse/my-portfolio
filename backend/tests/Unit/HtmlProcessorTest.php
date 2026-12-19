<?php

namespace Tests\Unit;

use App\Support\HtmlProcessor;
use PHPUnit\Framework\TestCase;

class HtmlProcessorTest extends TestCase
{
    public function test_strips_scripts_event_handlers_and_dangerous_urls(): void
    {
        $out = HtmlProcessor::sanitize(
            '<p onclick="evil()">Hi</p><script>alert(1)</script><a href="javascript:alert(1)" onmouseover="x()">x</a>'
            .'<img src="x" onerror="y()"><iframe src="https://evil.test"></iframe><style>p{}</style>'
            .'<a href="https://ok.test" target="_blank">ok</a><!-- comment -->'
        );

        $this->assertStringNotContainsString('<script', $out);
        $this->assertStringNotContainsString('alert(1)', $out);
        $this->assertStringNotContainsString('onclick', $out);
        $this->assertStringNotContainsString('onmouseover', $out);
        $this->assertStringNotContainsString('onerror', $out);
        $this->assertStringNotContainsString('javascript:', $out);
        $this->assertStringNotContainsString('iframe', $out);
        $this->assertStringNotContainsString('<style', $out);
        $this->assertStringNotContainsString('comment', $out);
        $this->assertStringContainsString('<p>Hi</p>', $out);
        $this->assertStringContainsString('href="https://ok.test"', $out);
        $this->assertStringContainsString('rel="noopener noreferrer"', $out);
    }

    public function test_unknown_tags_are_unwrapped_and_code_blocks_survive(): void
    {
        $out = HtmlProcessor::sanitize('<custom-x>kept <b>bold</b></custom-x><pre><code class="language-php">$a &lt; $b;</code></pre>');

        $this->assertStringContainsString('kept <b>bold</b>', $out);
        $this->assertStringNotContainsString('custom-x', $out);
        $this->assertStringContainsString('<code class="language-php">$a &lt; $b;</code>', $out);
    }

    public function test_adds_ids_and_builds_toc_with_duplicates(): void
    {
        $r = HtmlProcessor::process('<h2>Deploy now</h2><h3>Deploy now</h3><h4>Ignored</h4><h2>!!!</h2>');

        $this->assertSame([
            ['id' => 'deploy-now', 'text' => 'Deploy now', 'level' => 2],
            ['id' => 'deploy-now-2', 'text' => 'Deploy now', 'level' => 3],
            ['id' => 'section', 'text' => '!!!', 'level' => 2],
        ], $r['toc']);
        $this->assertStringContainsString('<h2 id="deploy-now">Deploy now</h2>', $r['html']);
        $this->assertStringNotContainsString('id="ignored"', $r['html']);
    }

    public function test_handles_bengali_and_cjk_headings_as_utf8(): void
    {
        $r = HtmlProcessor::process('<h2>গ্রামের গল্প</h2><p>আমার গ্রাম</p><h2>日本語の見出し</h2>');

        $this->assertSame('গ্রামের-গল্প', $r['toc'][0]['id']);
        $this->assertSame('গ্রামের গল্প', $r['toc'][0]['text']);
        $this->assertSame('日本語の見出し', $r['toc'][1]['id']);
        $this->assertStringContainsString('<p>আমার গ্রাম</p>', $r['html']);
    }

    public function test_empty_input(): void
    {
        $this->assertSame(['html' => '', 'toc' => []], HtmlProcessor::process(null));
        $this->assertSame(['html' => '', 'toc' => []], HtmlProcessor::process('   '));
    }
}
