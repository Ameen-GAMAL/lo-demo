"""Judge paths on a fresh server or the self-contained build. Never send chat."""
from browser import UI, ROOT, server, launch, sync_playwright, time
import sys


def exercise(b, url, track, alt, arabic):
    u = UI(b, url, 320 if alt else 390, 640 if alt else 844, open_page=False)
    p = u.p
    posts = []
    p.on("request", lambda r: posts.append(r.url) if r.method == "POST" else None)
    if url.startswith("file:"):
        p.context.set_offline(True)
    p.goto(url + "#judge")
    p.wait_for_selector("#judgeTitle")
    if arabic:
        u.click("lang")
    start = time.monotonic()
    words = 0
    for action in ["judgeTrack-"+track, "judgeNext", "judgeAlt" if alt else "judgeNext", "judgeNext", "judgeStress"]:
        u.click(action)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (action, track)
        words += len(u.text(".judgeStepCard").split())
        if action == "judgeStress":
            break
        if p.locator(".judgeCompareRows").count() and not arabic:
            values = p.locator(".judgeCompareRow strong").all_inner_texts()
            expected = (["KD 11000", "KD 25400" if alt else "KD 21800"] if track=="company"
                        else ["KD −70","KD 50"] if alt else ["KD −20","KD 100"])
            assert values == expected, values
    assert p.locator(".judgeCompareRow.atRisk").count()==1
    assert p.locator(".judgeCompareRow.protected").count()==1
    if not arabic:
        values = p.locator(".judgeCompareRow strong").all_inner_texts()
        expected = (["KD 9200","KD 23000"] if track=="company"
                    else ["KD −70","KD 50"] if alt else ["KD −20","KD 100"])
        assert values == expected, values
    if track=="company":
        with p.expect_download() as download:
            p.click(".judgeResultCard a")
        brief = download.value.path().read_text(encoding="utf8")
        assert "23000" in brief and "9200" in brief
    u.click("judgeFinish")
    elapsed = time.monotonic()-start
    words += len(u.text(".judgeFinal").split())
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    if not arabic:
        assert ("13,800" if track=="company" else "120") in u.text(".judgeGain")
    u.click("judgeResults","judgeUnstress","judgeStress","judgeFinish","judgeReset")
    other = 'personal' if track == 'company' else 'company'
    assert p.locator('[data-act=judgeTrack-'+other+']').get_attribute('aria-pressed') == 'true'
    assert p.locator('[data-act=judgeNext]').bounding_box()['y'] < p.viewport_size['height']
    assert not posts and not u.errors
    print(track, alt, "ar" if arabic else "en", round(elapsed,2), "seconds", words, "words",flush=True)
    p.close()


def company_home(b, url):
    u = UI(b, url, 390, 844, open_page=False)
    p = u.p
    p.goto(url)
    u.click("company","companyHome")
    baseline = u.text(".companyHome .judgeMetrics")
    assert "63,000" in baseline
    u.click("resumeCompany","case-hire")
    p.click("#companyAsk [type=submit]")
    u.click("companyHome")
    assert u.text(".companyHome .judgeMetrics") == baseline
    u.click("lang")
    u.fits()
    u.click("lang","resumeCompany")
    assert p.locator(".report").is_visible()
    u.click("companyHome","newQuestion")
    assert p.input_value("#companyQuestion") == ""
    u.click("companyHome")
    assert u.text(".companyHome .judgeMetrics") == baseline
    print("PASS company home, resume and new question",flush=True)
    p.close()


if __name__ == "__main__":
    proc = None
    if "--offline" in sys.argv:
        url = (ROOT / "dist/LO-offline.html").as_uri()
    else:
        proc,url = server()
    try:
        with sync_playwright() as pw:
            b = launch(pw)
            company_home(b,url)
            for track in ["personal","company"]:
                for alt in [False,True]:
                    for arabic in [False,True]:
                        exercise(b,url,track,alt,arabic)
            b.close()
    finally:
        if proc:
            proc.terminate()
            proc.wait()
