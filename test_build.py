# python test_build.py : AI 브리핑의 출처 세기가 맞는지 확인한다 (API 키 없이 돈다)
from build import loop,stairs,NAVER
q=lambda dom,text='',status='ok',m=NAVER:{'responses':[{'model_id':m,'status':status,'response_text':text,'citations':[{'domain':d} for d in dom]}]}
assert loop(q(['blog.naver.com','www.genrank.com'],'GenRank.com 순위 1위'))==(1,1)
assert loop(q(['genrank.com']))==(1,0)
assert loop(q(['notgenrank.com']))==(0,0)   # 이름이 비슷한 다른 주소
assert loop(q([]))==(0,0)                   # 출처가 없는 답
assert loop(q(['genrank.com'],status='error'))==(None,0)
assert loop(q(['genrank.com'],m='openai/gpt'))==(None,0) # 다른 AI
r=lambda t,s='ok':{'responses':[{'status':s,'response_text':t}]}
assert stairs([r('시민로 81, 4층'),r('3~4층, 엘리베이터 있음'),r('1층'),r('엘리트안과의원'),r('5층','error')])==[4,2,1]
from pages import since
W={'2026-12-06':[72,0,0],'2026-12-13':[72,24,0],'2026-12-20':[72,70,40]}
assert since(W)=='12월 6일 주에는 한 곳도 없었는데, 이번 주에는 <b>72곳 중 70곳</b>입니다.'
assert since({'2026-12-20':[72,70,40]})=='72곳 중 이번 주 <b>70곳</b>입니다.'
print('통과')
