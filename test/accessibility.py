from browser import *

proc, url = server()
try:
    with sync_playwright() as pw:
        b = launch(pw)
        u = UI(b, url)
        p = u.p
        c = u.click
        p.evaluate((ROOT / "node_modules/axe-core/axe.min.js").read_text())
        failures = []
        for path in [
            (),
            ("assumptions",),
            ("close", "note"),
            ("eg-0", "read"),
            ("close", "late-2", "draft"),
            ("close", "summary"),
            ("event-4",),
            ("close", "bank"),
            ("close", "backtest", "reveal"),
            ("lang",),
            ("twin",),
            ("purchase",),
            ("phoneEdit",),
        ]:
            c(*path)
            result = p.evaluate(
                """async()=> (await axe.run()).violations.map(v=>[v.id,v.impact,v.nodes.map(n=>n.target).slice(0,4),v.nodes[0].failureSummary])"""
            )
            print(path, result, flush=True)
            failures.extend(result)
        def audit_bank():
            result = p.evaluate(
                """async()=> (await axe.run()).violations.map(v=>[v.id,v.impact,v.nodes.map(n=>n.target).slice(0,4),v.nodes[0].failureSummary])"""
            )
            print(("bank", p.locator(".bank-steps [aria-current=step]").inner_text() if p.locator(".bank-steps [aria-current=step]").count() else "reset"), result, flush=True)
            failures.extend(result)

        c("close", "bank")
        audit_bank()
        c("bankAccount-everyday")
        audit_bank()
        c("bankConsent")
        audit_bank()
        c("bankImport")
        p.locator('[data-act="bankScenario"]').wait_for()
        audit_bank()
        c("bankScenario")
        audit_bank()
        c("disconnect")
        audit_bank()
        c("close")
        assert not failures, failures
finally:
    proc.terminate()
    proc.wait()
