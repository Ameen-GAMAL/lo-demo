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

def chat_handoff(b,url):
    u=UI(b,url,open_page=False)
    p=u.p
    p.set_default_timeout(5500)
    calls=[]
    p.route('**/api/mode',lambda r:r.fulfill(json={'configured':True}))
    def chat_route(r):
        body=r.request.post_data_json
        calls.append(body)
        assert body['track']=='personal'
        assert body['context']['reserveProtected'] is True
        assert 'ledger' not in body['context']
        r.fulfill(json={
            'revision':body['revision'],
            'reply':'We can compare a purchase with your current plan. What amount and date should we test?',
            'suggestions':['I want to buy a car']
        })
    p.route('**/api/agent-chat',chat_route)
    p.goto(url)
    u.click('manualSetup')
    p.fill('[name=balance]','230')
    p.fill('[name=reserve]','0')
    p.click('#buildTwin button[type=submit]')
    p.wait_for_selector('#askTwin')
    u.click('goOverview')
    p.wait_for_selector('.planNotes')
    u.click('chat')
    p.wait_for_selector('#loChatForm')
    p.evaluate((ROOT / 'node_modules/axe-core/axe.min.js').read_text())
    violations = p.evaluate('''async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])''')
    assert not violations, violations
    assert 'CSV files and bank accounts are not sent' in u.text('.chatPrivacy')
    p.fill('#chatInput','How can I protect my reserve?')
    p.click('#loChatForm [type=submit]')
    p.wait_for_selector('.chatMessage.assistant')
    violations = p.evaluate('''async()=> (await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)])''')
    assert not violations, violations
    assert len(calls)==1
    assert p.locator('[data-act^="chatTest-"]').count()==1
    p.locator('[data-act^="chatTest-"]').click()
    p.wait_for_selector('#guidedValue')
    p.fill('#guidedValue','1')
    p.click('[data-act=guideContinue]')
    p.wait_for_selector('#guidedValue')
    p.fill('#guidedValue',goal_date.isoformat())
    p.click('[data-act=guideContinue]')
    p.wait_for_selector('.goalForecast')
    assert 'Savings goal' not in u.text('.planNotes')
    assert not u.errors,u.errors
    u.fits()
    p.close()
    print('PASS chat to local preview',flush=True)

def company_chat_handoff(b,url):
    u=UI(b,url,open_page=False)
    p=u.p
    p.set_default_timeout(5500)
    calls=[]
    p.route('**/api/mode',lambda r:r.fulfill(json={'configured':True}))
    def route(r):
        body=r.request.post_data_json
        calls.append((r.request.url,body))
        if r.request.url.endswith('/api/agent-chat'):
            assert body['track']=='company'
            assert body['context']['scenario']=='none'
            r.fulfill(json={
                'revision':body['revision'],
                'reply':'We can shape that into a company cash-flow test.',
                'suggestions':['Explore a hiring plan']
            })
        else:
            assert r.request.url.endswith('/api/agent-read')
            r.fulfill(json={
                'revision':body['revision'],
                'kind':'hire',
                'facts':[],
                'focus':'engineering',
                'question':'How many new engineers should I test?'
            })
    p.route('**/api/agent-*',route)
    p.goto(url)
    u.click('company')
    p.wait_for_selector('#companyAsk')
    u.click('chat')
    p.wait_for_selector('#loChatForm')
    p.fill('#chatInput','What should I review before hiring?')
    p.click('#loChatForm [type=submit]')
    p.wait_for_selector('.chatMessage.assistant')
    p.locator('[data-act^="chatTest-"]').click()
    p.wait_for_selector('#companyForm')
    assert p.locator('#companyKind').input_value()=='hire'
    assert len(calls)==2
    assert not u.errors,u.errors
    u.fits()
    p.close()
    print('PASS company chat to scenario setup',flush=True)

def chat_language_switch(b,url):
    u=UI(b,url,open_page=False)
    p=u.p
    p.set_default_timeout(5500)
    calls=[]
    p.route('**/api/mode',lambda r:r.fulfill(json={'configured':True}))
    def route(r):
        body=r.request.post_data_json
        calls.append(body)
        language=body['language']
        if len(calls)==1:
            assert body['context'] is None
            assert body['track']=='personal'
        else:
            assert len(calls)==2
            assert body['language']!=calls[0]['language']
            assert body['history'][-2]['content']==(
                'We can compare options without changing your plan.'
                if calls[0]['language']=='en'
                else 'نقدر نقارن الخيارات بدون تغيير خطتك.'
            )
        reply=(
            'We can compare options without changing your plan.'
            if language=='en'
            else 'نقدر نقارن الخيارات بدون تغيير خطتك.'
        )
        r.fulfill(json={'revision':body['revision'],'reply':reply,'suggestions':[]})
    p.route('**/api/agent-chat',route)
    p.goto(url)
    u.click('chat')
    p.wait_for_selector('#loChatForm')
    first_language=p.locator('html').get_attribute('lang')
    first_message=(
        'How can I protect my reserve?'
        if first_language=='en'
        else 'شلون أحافظ على احتياطيي؟'
    )
    p.fill('#chatInput',first_message)
    p.click('#loChatForm [type=submit]')
    p.wait_for_selector('.chatMessage.assistant')
    u.click('close')
    u.click('lang')
    u.click('chat')
    p.wait_for_selector('#loChatForm')
    second_language='ar' if first_language=='en' else 'en'
    second_message=(
        'شلون أحافظ على احتياطيي؟'
        if second_language=='ar'
        else 'How can I protect my reserve?'
    )
    p.fill('#chatInput',second_message)
    p.click('#loChatForm [type=submit]')
    p.locator('.chatMessage.assistant').nth(1).wait_for()
    assert len(calls)==2
    assert calls[1]['language']==second_language
    assert not u.errors,u.errors
    p.close()
    print('PASS chat language switch preserves session',flush=True)

def judge_chat_entry(b,url):
    for track in ('personal','company'):
        u=UI(b,url,open_page=False)
        p=u.p
        p.set_default_timeout(5500)
        calls=[]
        guided=[]
        p.route('**/api/mode',lambda r:r.fulfill(json={'configured':True}))
        def route(r):
            body=r.request.post_data_json
            if body.get('guided'):
                guided.append(body)
                assert body['track']==track and set(body)=={'guided','track','language','revision'}
                return r.fulfill(json={'revision':body['revision'],'reply':
                    'When should the second group begin?' if track=='company' else 'What is the laptop price?'})
            calls.append(body)
            assert body['track']==track
            if track=='company':
                assert body['context']['scenario']=='hire'
                reply='We can shape that into a company cash-flow test.'
                idea='Explore a hiring plan'
            else:
                assert body['context']['stage']=='setup'
                assert body['context']['changeCount']==0
                assert body['context']['scenario']=='none'
                reply='We can test a purchase against the fictional baseline.'
                idea='Try a one-time purchase'
            r.fulfill(json={
                'revision':body['revision'],
                'reply':reply,
                'suggestions':[idea]
            })
        p.route('**/api/agent-chat',route)
        p.goto(url+'/#judge')
        u.click('judgeTrack-'+track)
        for step in range(3):
            if step==1:
                p.wait_for_selector('[data-act=judgeAlt]')
                assert len(guided)==1 and 'Live AI' in u.text('.judgeDescription')
            assert p.locator('[data-act="judgeChat"]').count()==1
            u.fits()
            if step<2:
                u.click('judgeNext')
        u.click('judgeChat')
        p.wait_for_selector('#loChatForm')
        p.fill('#chatInput','What should I test next?')
        p.click('#loChatForm [type=submit]')
        p.wait_for_selector('.chatMessage.assistant')
        assert len(calls)==1
        assert p.locator('[data-act^="chatTest-"]').count()==1
        u.click('close')
        assert p.url.endswith('#judge') and p.locator('.judgeMetrics').is_visible()
        u.click('judgeNext','judgeStress','judgeChat')
        assert p.locator('.chatMessage.assistant').is_visible()
        u.click('close','judgeFinish')
        assert p.locator('.judgeFinal').is_visible()
        assert not u.errors,u.errors
        p.close()
        print('PASS judge chat track',track,flush=True)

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
            chat_handoff(b,url+'/')
            company_chat_handoff(b,url+'/')
            chat_language_switch(b,url+'/')
            judge_chat_entry(b,url)
            b.close()
    finally:
        proc.terminate()
        proc.wait()
