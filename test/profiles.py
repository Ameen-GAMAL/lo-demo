"""First visit, local profile lifecycle and six decision tours. No paid requests."""
import os

from browser import launch, server, sync_playwright

os.environ["SUPABASE_URL"] = ""
os.environ["SUPABASE_PUBLISHABLE_KEY"] = ""


def run(b, url):
    p = b.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
    p.set_default_timeout(4500)
    # The saved salary example asserts balances for this specific billing window.
    p.clock.set_fixed_time("2026-12-18T09:00:00Z")
    errors, calls = [], []
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("request", lambda r: calls.append(r.url) if r.method == 'POST' else None)
    # Only the two explicitly selected judge paths may ask the agent.
    p.route("**/api/mode", lambda route: route.fulfill(json={"configured": True}))
    def unavailable(route):
        assert route.request.post_data_json.get("guided") is True
        route.fulfill(status=502,json={"error":"provider"})
    p.route("**/api/agent-chat", unavailable)
    p.goto(url)

    def click(action):
        p.click(f'[data-act="{action}"]')

    def fits():
        for width in (320, 390, 768, 1280):
            p.set_viewport_size({"width": width, "height": 844})
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (width, p.inner_text("h1"))
        p.set_viewport_size({"width": 390, "height": 844})

    def home(name):
        p.wait_for_selector(".loStats")
        assert name == p.inner_text("h1")
        fits()

    def save(name):
        click("saveSetup")
        p.fill("[name=nickname]", name)
        p.click("#saveProfile button[type=submit]")
        p.reload()
        home(name)

    def finish_company():
        p.click("#companyForm button[type=submit]")

    p.wait_for_selector(".welcome")
    assert p.locator(".journeySteps li").count() == 4
    assert p.locator(".journeySteps [aria-current=step]").get_attribute("data-journey-step") == "choose"
    click("account")
    assert "Cloud sign-in is not enabled" in p.inner_text("#drawer")
    click("close")
    p.wait_for_selector(".welcome")
    assert "history · budget · purchase test" in p.inner_text('[data-act="generate"] .pathFlow')
    assert "starting cash · company decision · reserve result" in p.inner_text('[data-act="company"] .pathFlow')
    fits()
    profiles_before_demo = p.evaluate("localStorage.getItem('lo.profiles.v1')")
    click("judgeDemo")
    p.wait_for_selector(".judgeStepCard")
    click("judgeTrack-personal")
    click("judgeNext")
    p.wait_for_selector('[data-act=judgeAlt]')
    assert "How much is the laptop?" in p.inner_text(".judgeTestCard")
    click("judgeNext")
    assert "Starting balance" in p.inner_text(".judgeMetrics")
    assert "Buy a laptop on Thursday" in p.inner_text(".judgeTestCard")
    click("judgeNext")
    assert "Same ending balance" in p.inner_text("h1")
    assert p.locator(".judgeCompareRow.atRisk").count() == 1
    assert p.locator(".judgeCompareRow.protected").count() == 1
    fits()
    click("judgeReset")
    click("judgeTrack-company")
    click("judgeNext")
    p.wait_for_selector('[data-act=judgeAlt]')
    assert "When should the second group start?" in p.inner_text(".judgeTestCard")
    click("judgeNext")
    assert "Monthly collections" in p.inner_text(".judgeMetrics")
    assert "Add six people to the team" in p.inner_text(".judgeTestCard")
    click("judgeNext")
    assert "The hiring schedule changes" in p.inner_text("h1")
    assert "11000" in p.inner_text(".judgeResultCard")
    assert "21800" in p.inner_text(".judgeResultCard")
    fits()
    click("lang")
    assert "راجع" in p.inner_text(".judgeDemo .quickSteps [aria-current=step]")
    click("lang")
    assert p.evaluate("localStorage.getItem('lo.profiles.v1')") == profiles_before_demo
    click("judgeChat")
    p.wait_for_selector("#chatInput")
    assert "Current plan linked" in p.inner_text(".chatContext")
    assert "nothing changes until you review" in p.inner_text(".chatPrivacy")
    p.goto(url)
    p.wait_for_selector(".welcome")
    p.goto(url + "/#judge")
    p.wait_for_selector(".judgeStepCard")
    assert "Rehearse a money decision" in p.inner_text("h1")
    assert p.evaluate("localStorage.getItem('lo.profiles.v1')") == profiles_before_demo
    click("leaveSpace")
    p.wait_for_selector(".welcome")
    p.goto(url + "/#tour")
    p.wait_for_selector('[data-act="tourBusiness"]')
    for choice in ("laptop", "trip", "headphones"):
        click("pick-" + choice)
        click("demoNext")
        click("demoNext")
        p.wait_for_selector(".quickCompare")
        click("again")
    click("tourBusiness")
    assert "Pick" in p.inner_text(".quickSteps [aria-current=step]")
    assert "Company baseline" in p.inner_text(".budget .quickCardHead")
    click("lang")
    assert "اختيار" in p.inner_text(".quickSteps [aria-current=step]")
    click("lang")
    cases = [("software", "12,000", "33,800"), ("branch", "7,500", "28,500"), ("hire", "11,000", "21,800")]
    for kind, first, second in cases:
        click("tourOption-" + kind)
        click("demoNext")
        assert first in p.inner_text(".tourReport strong")
        assert "Current plan" in p.inner_text(".tourReport .quickCardHead")
        click("demoNext")
        assert second in p.inner_text(".tourReport strong")
        assert "Alternative plan" in p.inner_text(".tourReport .quickCardHead")
        fits()
        if kind != "hire":
            click("again")
    click("demoNext")
    p.wait_for_selector(".report")
    click("exitCompany")
    p.reload()
    p.wait_for_selector(".welcome")

    click("generate")
    assert p.locator(".journeySteps [aria-current=step]").get_attribute("data-journey-step") == "setup"
    click("story-salary")
    p.click("#buildTwin button[type=submit]")
    assert p.locator(".journeySteps [aria-current=step]").get_attribute("data-journey-step") == "test"
    p.fill("#firstDecision", "Private trial draft")
    save("Personal")
    assert "Private trial draft" not in p.evaluate("localStorage.getItem('lo.profiles.v1')")
    assert "KD 740" in p.inner_text(".loSummary")
    assert "KD 340" in p.inner_text(".loWatch")
    click("savedCase-1")
    assert "gym" in p.input_value("#firstDecision")
    click("goOverview")
    assert p.locator(".decisionJourney [aria-current=step]").get_attribute("data-journey-step") == "test"
    click("leaveSpace")
    home("Personal")
    click("editSaved")
    p.fill('[name="reserve"]', "400")
    p.click("#buildTwin button[type=submit]")
    p.click("#saveProfile button[type=submit]")
    assert "KD 60 below reserve" in p.inner_text(".loRisk")

    click("browse")
    click("setupCompany")
    assert p.locator(".journeySteps [aria-current=step]").get_attribute("data-journey-step") == "setup"
    p.fill('[name="opening"]', "62500")
    finish_company()
    assert p.locator(".journeySteps [aria-current=step]").get_attribute("data-journey-step") == "test"
    save("Safa Financial Services")
    assert "62,500" in p.inner_text(".loStats")
    assert "35,500" in p.inner_text(".loWatch")
    p.click(".loSchedule summary")
    assert p.locator(".loSchedule tbody tr").count() == 6
    click("editSaved")
    p.fill('[name="opening"]', "21000")
    finish_company()
    p.click("#saveProfile button[type=submit]")
    assert "−6,000" in p.inner_text(".loRisk")
    click("lang")
    p.reload()
    home("Safa Financial Services")
    assert p.get_attribute("html", "dir") == "rtl"
    assert "رحلة قرارك" in p.inner_text(".journeyPrompt")
    click("savedCase-0")
    assert p.input_value("#companyQuestion")
    click("toggleHistory")
    assert "2026" not in p.inner_text("#companyData")
    click("profileHome")
    click("switchSaved")
    home("Personal")
    click("browse")
    p.goto(url + "/#tour")
    click("tourBusiness")
    click("tourOption-branch")
    click("demoNext")
    click("demoNext")
    fits()
    click("leaveSpace")
    p.reload()
    home("Personal")
    assert "60" in p.inner_text(".loRisk")
    p.on("dialog", lambda d: d.accept())
    click("forget")
    home("Safa Financial Services")
    click("forget")
    p.reload()
    p.wait_for_selector(".welcome")
    assert p.evaluate("localStorage.getItem('lo.profiles.v1')") is None
    p.evaluate("localStorage.setItem('lo.profiles.v1','corrupt')")
    p.reload()
    p.wait_for_selector(".welcome")
    assert len(calls)==2 and all(path.endswith('/api/agent-chat') for path in calls), calls
    assert not errors, errors
    print("PASS tours, both profiles, edits, cash lows, isolation, responsive RTL and removal")
    p.close()


if __name__ == "__main__":
    proc, url = server()
    try:
        with sync_playwright() as pw:
            browser = launch(pw)
            run(browser, url)
            browser.close()
    finally:
        proc.terminate()
        proc.wait()
