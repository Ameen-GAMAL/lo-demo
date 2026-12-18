"""Offline browser integration tests. All model routes are intercepted."""
from browser import *
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

today = datetime.now(ZoneInfo("Asia/Kuwait")).date()
next_thursday = today + timedelta(days=(3 - today.weekday()) % 7)
goal_date = today + timedelta(days=180)
cases=[
('company','en','Can we hire 3 engineers?', 'hire',{'engineering':'3','engineeringPay':'1500'}),
('personal','ar','هل أقدر أشتري لابتوب الخميس؟','expense',{'date':next_thursday.isoformat(),'amount':'150'}),
('company','ar','نبي نصرف ٨٠٠٠ د.ك على حملة تسويقية في مارس','custom',{'upfrontCost':'8000','startMonth':'3','compareMonth':'6'}),
('personal','en',f'Could I add a KD 8 monthly subscription starting {today.isoformat()}?', 'cost',{'amount':'8','date':today.isoformat()})
]
def run_case(b,url,case):
    track,lang,note,kind,fields=case
    company=track=='company'
    u=UI(b,url,open_page=False)
    p=u.p
    p.set_default_timeout(5500)
    calls=[]
    def route(r):
        body=r.request.post_data_json
        calls.append(body)
        assert len(calls)<=2
        obj=dict(revision=body['revision'])
        if len(calls)==1:
            obj.update(kind=kind,fields={k:v for k,v in fields.items() if v in note},focus='confirm' if kind=='custom' else 'engineeringPay' if company else 'amount',question='What is your estimate?' if lang=='en' else 'كم المبلغ؟')
        else:
            assert 'note' not in body
            operation = 'late' if company else 'expense' if kind == 'expense' else 'delay'
            obj.update(operation=operation,explanation='Cash timing matters before payroll.' if lang=='en' else 'موعد الدفع يؤثر على السيولة.')
        r.fulfill(json=obj)
    p.route('**/api/mode',lambda r:r.fulfill(json={'configured':True}))
    p.route('**/api/agent-*',route)
    p.goto(url)
    c=u.click
    if lang=='ar': c('lang')
    if company: c('company')
    else:
        c('manualSetup')
        p.fill('[name=balance]','230')
        p.fill('[name=reserve]','100')
        p.fill('[name=pay]','200')
        p.fill('[name=payDay]','25')
        p.click('#buildTwin button[type=submit]')
    form='#companyAsk' if company else '#askTwin'
    p.wait_for_selector(form+' .primary .spark')
    p.fill('#companyQuestion' if company else '#firstDecision',note)
    p.click(form+' [type=submit]')
    p.wait_for_selector('.agentAsk, main p.amber')
    if not p.locator('.agentAsk').count():
        raise AssertionError(('read failed',track,lang,u.errors))
    selector='#companyKind' if company else '#personalReview [name=kind]'
    if p.locator(selector).count() and p.input_value(selector)!=kind:
        raise AssertionError(p.input_value(selector))
    for key,val in fields.items():
        el=p.locator('main [name="'+key+'"]')
        if el.count():
            if el.evaluate('e=>e.tagName')=='SELECT':el.select_option(val)
            else:el.fill(val)
    p.click('main [type=submit]')
    p.wait_for_selector('.agentReply, .agentFallback, #companyError:not(:empty), #agentError:not(:empty)')
    if not company and kind == 'expense':
        assert p.locator('.agentValues div').nth(1).inner_text().startswith(
            str(next_thursday.day)
        )
    if p.locator('.agentReply').count():
        print('PASS agent stub',track,lang,flush=True)
        assert len(calls)==2
        u.fits()
        if not company:
            c('agentLater' if kind=='expense' else 'agentApply')
            p.wait_for_selector('.planNotes')
    else:
        raise AssertionError(('no explanation',len(calls),u.errors))
    assert not u.errors,u.errors
    p.close()
def local_review(b,url,offline):
    u=UI(b,url,open_page=False)
    p=u.p
    p.set_default_timeout(5000)
    calls=[]
    def reject(r):
        calls.append(r.request.url)
        r.fulfill(status=502,json={'error':'provider'})
    p.route('**/api/mode',lambda r:r.fulfill(json={'configured':not offline}))
    p.route('**/api/agent-*',reject)
    p.goto(url)
    if offline: u.click('lang')
    u.click('manualSetup')
    p.fill('[name=balance]','230')
    p.fill('[name=reserve]','0')
    p.click('#buildTwin button[type=submit]')
    p.fill('#firstDecision',cases[1 if offline else 3][2])
    p.click('#askTwin [type=submit]')
    p.wait_for_selector('#personalReview')
    if offline:
        for _ in range(3):
            if p.locator('.agentValues').count(): break
            field=p.locator('#personalReview input').first
            name=field.get_attribute('name')
            assert name in ('amount','date'),name
            field.fill('150' if name=='amount' else cases[1][4]['date'])
            p.click('#personalReview [type=submit]')
        p.wait_for_selector('.agentValues')
    else:
        assert p.input_value('[name=date]')==cases[3][4]['date']
        assert p.input_value('[name=amount]')=='8'
        assert p.input_value('[name=kind]')=='cost'
        p.click('#personalReview [type=submit]')
    p.wait_for_selector('.agentValues')
    assert len(calls)==(0 if offline else 1)
    assert not u.errors,u.errors
    u.fits()
    p.close()
    print('PASS local review', 'offline' if offline else 'after 502',flush=True)

def guided_goal(b,url,lang):
    u=UI(b,url,open_page=False)
    p=u.p
    p.set_default_timeout(5500)
    calls=[]
    p.route('**/api/mode',lambda r:r.fulfill(json={'configured':True}))
    p.route('**/api/agent-*',lambda r:(calls.append(r.request.url),r.fulfill(status=503,json={'error':'not expected'})))
    p.goto(url)
    if lang=='ar':u.click('lang')
    u.click('manualSetup')
    p.fill('[name=balance]','230')
    p.fill('[name=reserve]','0')
    p.click('#buildTwin button[type=submit]')
    p.fill('#firstDecision','I want to buy a car' if lang=='en' else 'أبي أشتري سيارة')
    p.click('#askTwin [type=submit]')
    p.wait_for_selector('#personalReview [name=target]')
    assert ('What total amount' in u.text('.agentAsk')) if lang=='en' else ('المبلغ الإجمالي' in u.text('.agentAsk'))
    p.fill('#personalReview [name=target]','1')
    p.click('#personalReview [type=submit]')
    p.wait_for_selector('#personalReview [name=date]')
    assert ('exact date' in u.text('.agentAsk')) if lang=='en' else ('التاريخ المحدد' in u.text('.agentAsk'))
    p.fill('#personalReview [name=date]',goal_date.isoformat())
    p.click('#personalReview [type=submit]')
    p.wait_for_selector('.goalForecast')
    assert not calls,calls
    p.fill('#goalTarget','1')
    p.fill('#goalDate',goal_date.isoformat())
    p.click('[data-act=agentGoalRecalculate]')
    p.wait_for_selector('.goalForecast')
    if not p.locator('[data-act=agentGoalApply]').count():
        raise AssertionError(('goal should fit the default forecast',u.text('.goalForecast')))
    p.click('[data-act=agentGoalApply]')
    p.wait_for_selector('.planNotes')
    assert 'Savings goal' in u.text('.planNotes') or 'هدف ادخار' in u.text('.planNotes')
    assert not u.errors,u.errors
    u.fits()
    p.close()
    print('PASS guided goal',lang,flush=True)

if __name__=='__main__':
    proc,url=server()
    try:
        with sync_playwright() as pw:
            b=launch(pw)
            for case in cases:
                run_case(b,url+'/',case)
            for offline in [True,False]:
                local_review(b,url+'/',offline)
            for lang in ['en','ar']:
                guided_goal(b,url+'/',lang)
            b.close()
    finally:
        proc.terminate()
        proc.wait()
