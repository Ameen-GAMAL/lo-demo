"""Exercise Supabase auth and profile sync against a mocked project."""
import json
import os
import time
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from browser import launch, server, sync_playwright

os.environ["SUPABASE_URL"] = "https://example.supabase.co"
os.environ["SUPABASE_PUBLISHABLE_KEY"] = "sb_publishable_test-key"

proc, url = server()
try:
    with sync_playwright() as pw:
        browser = launch(pw)
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.set_default_timeout(6000)
        errors, writes, auth_emails, deletes = [], [], [], []
        page.on("pageerror", lambda error: errors.append(str(error)))

        user = {
            "id": "11111111-1111-4111-8111-111111111111",
            "aud": "authenticated",
            "role": "authenticated",
            "email": "cloud@example.com",
            "app_metadata": {"provider": "email", "providers": ["email"]},
            "user_metadata": {},
            "created_at": "2026-12-17T00:00:00.000Z",
        }
        deadline = (
            datetime.now(ZoneInfo("Asia/Kuwait")).date() + timedelta(days=180)
        ).isoformat()
        goals = [{"target": "30", "deadline": deadline}]
        cloud_rows = []
        row = {
            "track": "personal",
            "name": "Cloud example",
            "profile_data": {
                "track": "personal",
                "name": "Cloud example",
                "id": "salary",
                "fields": {"reserve": "100", "bill": "300", "pay": "400"},
                "goals": goals,
            },
            "goal_plans": goals,
            "updated_at": "2026-12-17T00:00:00.000Z",
        }
        cloud_rows.append(row)

        def mock_supabase(route):
            request = route.request
            path = request.url.split("example.supabase.co", 1)[-1]
            if path.startswith("/auth/v1/user"):
                route.fulfill(status=200, json=user)
            elif path.startswith("/auth/v1/otp"):
                auth_emails.append(json.loads(request.post_data)["email"])
                route.fulfill(status=200, json={})
            elif path.startswith("/auth/v1/token"):
                route.fulfill(status=200, json=session)
            elif path.startswith("/rest/v1/lo_profiles") and request.method == "GET":
                route.fulfill(status=200, json=[row], headers={"content-range": "0-0/1"})
            elif path.startswith("/rest/v1/lo_profiles") and request.method == "POST":
                writes.append(json.loads(request.post_data))
                route.fulfill(status=201, body="")
            elif path.startswith("/rest/v1/lo_profiles") and request.method == "DELETE":
                deletes.append(request.url)
                cloud_rows[:] = [item for item in cloud_rows if item["track"] != "personal"]
                route.fulfill(status=204, body="")
            else:
                route.fulfill(status=204, body="")

        page.route("https://example.supabase.co/**", mock_supabase)
        session = {
            "access_token": "fake-access-token",
            "refresh_token": "fake-refresh-token",
            "token_type": "bearer",
            "expires_in": 3600,
            "expires_at": int(time.time()) + 3600,
            "user": user,
        }
        page.add_init_script(
            "localStorage.setItem('sb-example-auth-token', "
            + json.dumps(json.dumps(session))
            + ")"
        )
        page.goto(url)
        page.locator('[data-act="account"]').first.click()
        page.wait_for_function(
            "() => document.querySelector('#drawer')?.textContent.includes('cloud@example.com')"
        )
        page.locator('[data-act="cloudRestore"]').click()
        page.wait_for_function(
            "() => document.querySelector('#drawer')?.textContent.includes('Cloud profiles loaded')"
        )
        page.locator('dialog[open] [data-act="close"]').click()
        assert page.locator(".loHome h1").inner_text() == "Cloud example"
        assert "KD 30" in page.locator(".loGoals").inner_text()
        page.locator('[data-act="account"]').first.click()
        page.locator('[data-act="cloudUpload"]').click()
        page.wait_for_function(
            "() => document.querySelector('#drawer')?.textContent.includes('synced to your account')"
        )
        assert writes and writes[0][0]["track"] == "personal"
        assert writes[0][0]["goal_plans"] == goals
        assert writes[0][0]["profile_data"]["goals"] == goals
        page.locator('dialog[open] [data-act="close"]').click()
        page.on("dialog", lambda dialog: dialog.accept())
        page.locator('.loHome [data-act="forget"]').click()
        page.wait_for_selector(".welcome")
        assert not deletes, "Removing the browser profile must not delete its cloud copy"
        page.locator('[data-act="account"]').first.click()
        page.locator('dialog[open] [data-act="cloudManage"]').click()
        page.wait_for_function(
            "() => document.querySelector('#drawer')?.textContent.includes('Cloud example')"
        )
        page.evaluate(
            """() => {
              window.__savedStorageSetItem = Storage.prototype.setItem;
              Storage.prototype.setItem = function(key, value) {
                if (key === 'lo.profiles.v1') throw new DOMException('blocked', 'QuotaExceededError');
                return window.__savedStorageSetItem.call(this, key, value);
              };
            }"""
        )
        page.locator('dialog[open] [data-act="cloudRestore"]').click()
        page.wait_for_function(
            "() => document.querySelector('#drawer')?.textContent.includes('Could not save the cloud profiles')"
        )
        assert not deletes, "A failed restore must leave the cloud copy untouched"
        page.locator('dialog[open] [data-act="cloudDelete-personal"]').click()
        page.wait_for_function(
            "() => document.querySelector('#drawer')?.textContent.includes('Cloud copy deleted')"
        )
        assert len(deletes) == 1
        assert cloud_rows == []

        guest = browser.new_page(viewport={"width": 390, "height": 844})
        guest.set_default_timeout(6000)
        guest.on("pageerror", lambda error: errors.append(str(error)))
        guest.route("https://example.supabase.co/**", mock_supabase)
        guest.goto(url)
        assert guest.locator(".welcomeCloud").is_visible()
        assert "Sign in or create account" in guest.locator(".welcomeCloud").inner_text()
        guest.locator('.welcomeCloud [data-act="account"]').click()
        guest.locator('dialog[open] [data-act="close"]').click()
        guest.locator('[data-act="manualSetup"]').click()
        guest.locator('#buildTwin [name="balance"]').fill("245")
        guest.locator('#buildTwin [name="reserve"]').fill("40")
        guest.locator('.quickBar [data-act="account"]').click()
        guest.locator("#cloudSignIn input[name=email]").fill("new@example.com")
        guest.locator("#cloudSignIn button[type=submit]").click()
        guest.wait_for_function(
            "() => document.querySelector('#drawer')?.textContent.includes('Check your email')"
        )
        assert auth_emails == ["new@example.com"]
        guest.goto(
            url
            + "?auth-callback=1#access_token=simulated-access&refresh_token=simulated-refresh"
            + "&token_type=bearer&expires_in=3600"
        )
        guest.wait_for_function(
            "() => document.querySelector('#drawer')?.open && document.querySelector('#drawer')?.textContent.includes('cloud@example.com')"
        )
        assert guest.locator('#buildTwin [name="balance"]').input_value() == "245"
        assert guest.locator('#buildTwin [name="reserve"]').input_value() == "40"
        assert guest.evaluate("localStorage.getItem('lo.auth-return.v1')") is None
        assert not errors, errors
        assert guest.locator("#buildTwin").count() == 1
        browser.close()
    print("PASS email-link sign-in, cloud restore, profile and goal sync")
finally:
    proc.terminate()
    proc.wait(timeout=5)
